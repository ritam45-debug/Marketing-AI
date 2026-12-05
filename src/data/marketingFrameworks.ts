import { FRAMEWORK_CATEGORIES, FRAMEWORK_OBJECTIVES } from './frameworksCatalogHelpers';
import { FRAMEWORKS_PART_1 } from './frameworksPart1';
import { FRAMEWORKS_PART_2 } from './frameworksPart2';
import { FrameworkCategoryId, FrameworkDefinition, FrameworkObjectiveId } from '../types';

export { FRAMEWORK_CATEGORIES, FRAMEWORK_OBJECTIVES };

export const MARKETING_FRAMEWORKS: FrameworkDefinition[] = [
  ...FRAMEWORKS_PART_1,
  ...FRAMEWORKS_PART_2,
];

export const FRAMEWORK_BY_ID: Record<string, FrameworkDefinition> = Object.fromEntries(
  MARKETING_FRAMEWORKS.map((f) => [f.id, f])
);

export function searchFrameworks(params: {
  query?: string;
  categoryId?: FrameworkCategoryId | 'ALL';
  objectiveId?: FrameworkObjectiveId | 'ALL';
}): FrameworkDefinition[] {
  const q = (params.query || '').trim().toLowerCase();
  return MARKETING_FRAMEWORKS.filter((fw) => {
    if (params.categoryId && params.categoryId !== 'ALL' && fw.categoryId !== params.categoryId) {
      return false;
    }
    if (
      params.objectiveId &&
      params.objectiveId !== 'ALL' &&
      !fw.objectives.includes(params.objectiveId)
    ) {
      return false;
    }
    if (!q) return true;
    return (
      fw.name.toLowerCase().includes(q) ||
      fw.categoryName.toLowerCase().includes(q) ||
      fw.purpose.toLowerCase().includes(q) ||
      fw.origin.toLowerCase().includes(q) ||
      fw.components.some((c) => c.toLowerCase().includes(q))
    );
  });
}
