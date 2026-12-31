
import {
  CompiledStage,
} from "./runtimeCompilerTypes";

import {
  RuntimeExtractionResult,
} from "./runtimeExecutionTypes";

import {
  RuntimeContextBuilder,
} from "./runtimeContextBuilder";

export class MetaExecutor {

  private readonly contextBuilder =
    new RuntimeContextBuilder();

  execute(
    stage: CompiledStage,
    html: string
  ): RuntimeExtractionResult {

    const context =
      this.contextBuilder.build(html);

    const values:
      Record<string, string | string[] | null> = {};

    for (const [fieldName, compiledField] of Object.entries(stage.fields)) {

      const extractedValues: string[] = [];

      for (const configuredSelector of compiledField.selectors ?? []) {

        const selector = configuredSelector.selector;
        const attribute = configuredSelector.attribute;

        if (!selector || !attribute) {
          continue;
        }

        try {
          context.dom(selector).each((_, element) => {
            const value = context.dom(element).attr(attribute);

            if (value?.trim()) {
              extractedValues.push(value.trim());
            }
          });
        } catch {
          // Ignore invalid selectors and continue to the next selector.
        }

        // For single-value fields, use the first successful selector.
        if (!compiledField.multiple && extractedValues.length > 0) {
          break;
        }
      }

      values[fieldName] = compiledField.multiple
        ? extractedValues.length > 0
          ? extractedValues
          : null
        : extractedValues[0] ?? null;
    }

    return {
      values,
    };
  }
}
