// A build is listed here only after its manual, image scope and interactive tests pass.
import {trainer as mxpro} from './mxpro5.mjs';
import {trainer as id3000} from './notifier-id3000.mjs';
import {trainer as veritas} from './veritas-r8.mjs';
import {trainer as menvier} from './menvier-ts510.mjs';
import {trainer as euroMini} from './pyronix-euro-mini.mjs';
import {trainer as id2000} from './notifier-id2000.mjs';
import {trainer as i9851} from './scantronic-9851.mjs';
import {trainer as mxpro4} from './mxpro4.mjs';
import {trainer as kentec} from './kentec-sigma-cpa.mjs';
import {trainer as fike} from './fike-twinflexpro.mjs';
import {trainer as cfpAlarmSense} from './c-tec-cfp-alarmsense.mjs';
import {trainer as ts690} from './menvier-ts690.mjs';
import {trainer as pearl} from './notifier-pearl.mjs';
import {trainer as veritasPlus} from './veritas-r8-plus.mjs';
import {trainer as esprit} from './haes-esprit.mjs';
import {trainer as exgo} from './advanced-exgo.mjs';

export const trainers = Object.freeze([mxpro,id3000,veritas,menvier,euroMini,id2000,i9851,mxpro4,kentec,fike,cfpAlarmSense,ts690,pearl,veritasPlus,esprit,exgo].sort((a,b) =>
  b.workflows.length-a.workflows.length || a.title.localeCompare(b.title,'en-GB')));
