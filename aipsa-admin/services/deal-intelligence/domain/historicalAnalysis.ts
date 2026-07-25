export interface HistoricalAnalysis {

  currentPrice: number;

  previousPrice: number | null;

  lowestPrice: number;

  highestPrice: number;

  averagePrice: number;

  percentageChange: number;

  trend: string;

}