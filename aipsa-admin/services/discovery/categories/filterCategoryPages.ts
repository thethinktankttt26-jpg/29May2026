export function filterCategoryPages(
  categoryPages: string[],
  supportedCategories: string[],
): string[] {

  return categoryPages.filter((url) => {

    const lowerUrl = url.toLowerCase();

    return supportedCategories.some((category) =>
      lowerUrl.includes(
        category.toLowerCase()
      )
    );

  });

}