import { twMerge } from 'tailwind-merge';

export type ClassValue = string | number | null | undefined | false | ClassValue[];

export function cn(...inputs: ClassValue[]) {
  return twMerge(inputs.filter(Boolean).join(' '));
}
