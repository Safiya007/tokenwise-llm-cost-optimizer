import {IntakeSchema} from './types';
export function validateIntake(value:unknown){return IntakeSchema.safeParse(value);}
