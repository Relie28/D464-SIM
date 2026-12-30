/**
 * All fresh-number questions, by code word and then by level: numberQuestions[18][3]() makes a level 3 question.
 * To add a topic, create a file like the others and list it here.
 */
import { makeOrBuyCost } from './make-or-buy-cost.js';
import { movingAverage } from './moving-average.js';
import { capacityRequired } from './capacity-required.js';
import { makespan } from './makespan.js';
import { utilization } from './utilization.js';
import { throughputAndBottleneck } from './throughput-and-bottleneck.js';
import { economicOrderQuantity } from './economic-order-quantity.js';
import { averageCycleInventory } from './average-cycle-inventory.js';
import { perfectOrders } from './perfect-orders.js';
import { sixSigmaDefects } from './six-sigma-defects.js';
import { specificationLimits } from './specification-limits.js';

export const numberQuestions = {
    18: makeOrBuyCost,
    23: movingAverage,
    27: capacityRequired,
    28: makespan,
    30: utilization,
    31: throughputAndBottleneck,
    33: economicOrderQuantity,
    38: averageCycleInventory,
    40: perfectOrders,
    67: sixSigmaDefects,
    68: specificationLimits,
};
