import { describe, it, expect } from 'vitest';
import { mapFinanceRowToData, getMasterData } from './kineticData';

describe('Kinetic Data Service', () => {
  describe('mapFinanceRowToData', () => {
    it('should correctly map a CSV row to a finance object', () => {
      const mockRow = [
        '$1,000,000', '$200,000', '$5,000', 'D', 'E',
        '$4,000', '$0', '50', '1.25', '0.5', '0.8'
      ];
      const result = mapFinanceRowToData(mockRow);
      expect(result.netWorth).toBe('$1,000,000');
      expect(result.liquidNetWorth).toBe('$200,000');
      expect(result.freedomRatio).toBe('125.0%');
      expect(result.fireRatio).toBe('50.0%');
      expect(result.runway).toBe('50');
    });

    it('should handle null/empty/short rows gracefully', () => {
      expect(mapFinanceRowToData(null)).toBeNull();
      expect(mapFinanceRowToData([])).toBeNull();
      expect(mapFinanceRowToData(['one'])).toBeNull();
    });
  });

  describe('getMasterData', () => {
    it('should return a complete Manifesto dataset with 3 goals', () => {
      const data = getMasterData();
      expect(data.goals).toHaveLength(3);
      expect(data.finance.netWorth).toBeDefined();
      expect(data.health.steps).toBeDefined();
    });
  });
});
