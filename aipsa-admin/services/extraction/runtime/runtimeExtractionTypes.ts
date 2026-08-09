export interface RuntimeExtractionField {

  field: string;

  value: string | string[] | null;

}

export interface RuntimeExtraction {

  fields: RuntimeExtractionField[];

}