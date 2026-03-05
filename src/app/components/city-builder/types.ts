export type BuildingType = 'office' | 'school' | 'home';
export type Gender = 'male' | 'female';
export type HeightOption = 'short' | 'medium' | 'tall';

export interface PersonConfig {
  gender: Gender;
  hair: number;
  height: HeightOption;
  skin: string;
}
