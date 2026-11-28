
import { JSONPath } from "jsonpath-plus";

import {
  CompiledStage,
} from "./runtimeCompilerTypes";

import {
  RuntimeExtractionResult,
} from "./runtimeExecutionTypes";

import {
  RuntimeContextBuilder,
} from "./runtimeContextBuilder";

export class JsonLdExecutor {

  private readonly contextBuilder =
    new RuntimeContextBuilder();

  execute(
    stage: CompiledStage,
    html: string
  ): RuntimeExtractionResult {

    const context =
      this.contextBuilder.build(html);

    const values:
      Record<
        string,
        string | string[] | null
      > = {};

    for (
      const [fieldName, compiledField]
      of Object.entries(stage.fields)
    ) {

      const selectors =
        compiledField.selectors ?? [];

      let extracted:
        string[] = [];

      for (const selector of selectors) {

        const path =
          this.normalizePath(
            selector.selector
          );

        if (!path) {
          continue;
        }

        const results: unknown[] = [];

        for (const document of context.jsonLdDocuments) {

          const filterMatched =
            this.matchesFilter(
              document,
              compiledField.jsonLdFilter
            );

          if (!filterMatched) {
            continue;
          }

          try {

            const matches =
              JSONPath({
                path,
                json: document,
                wrap: true,
                flatten: true,
              }) as unknown[];

            results.push(...matches);

          } catch {
            // Ignore invalid JSONPath selectors.
          }

                    if (
            !compiledField.multiple &&
            results.some(
              value =>
                value !== null &&
                value !== undefined &&
                String(value).trim().length > 0
            )
          ) {
            break;
          }

        }

        extracted =
          results
            .filter(
              value =>
                value !== null &&
                value !== undefined
            )
            .map(value => String(value))
            .filter(value => value.trim().length > 0);

        // Use the first selector that produces a result.
        if (extracted.length > 0) {
          break;
        }

      }

      values[fieldName] =
        compiledField.multiple
          ? extracted.length > 0
            ? extracted
            : null
          : extracted[0] ?? null;

    }

    return {
      values,
    };

  }

  private normalizePath(
    path: string
  ): string {

    const trimmed =
      path.trim();

    if (!trimmed) {
      return "";
    }

    if (trimmed.startsWith("$")) {
      return trimmed;
    }

    // JSON-LD properties such as @type
    if (trimmed.startsWith("@")) {

      const match =
        trimmed.match(/^(@[^.[\]]+)(.*)$/);

      if (match) {
        return `$['${match[1]}']${match[2]}`;
      }

    }

    if (trimmed.startsWith("[")) {
      return `$${trimmed}`;
    }

    return `$.${trimmed}`;

  }

  private matchesFilter(
    document: unknown,
    filter?: {
      path: string;
      equals: string;
    }
  ): boolean {

    if (!filter) {
      return true;
    }

    // Read JSON-LD @type directly.
    // JSONPath-Plus cannot reliably parse this special property path.
    if (filter.path === "@type") {

      if (
        !document ||
        typeof document !== "object"
      ) {
        return false;
      }

      const typeValue =
        (document as Record<string, unknown>)["@type"];

      if (Array.isArray(typeValue)) {
        return typeValue.some(
          value => String(value) === filter.equals
        );
      }

      return String(typeValue) === filter.equals;
    }

    const path =
      this.normalizePath(filter.path);

    if (!path) {
      return false;
    }

    try {

      const results =
        JSONPath({
          path,
          json: document,
          wrap: true,
          flatten: true,
        }) as unknown[];

      return results.some(
        value =>
          String(value) === filter.equals
      );

    } catch {

      return false;

    }

  }

}
