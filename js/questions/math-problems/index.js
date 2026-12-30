/**
 * All Math lab problems, by skill id: mathProblems.eoq is a list of functions that each make one problem.
 */
import { costProblems } from './cost.js';
import { forecastingProblems } from './forecasting.js';
import { capacityAndFlowProblems } from './capacity-and-flow.js';
import { inventoryProblems } from './inventory.js';
import { deliveryAndMoneyProblems } from './delivery-and-money.js';
import { qualityProblems } from './quality.js';
import { projectsAndEnvironmentProblems } from './projects-and-environment.js';

export const mathProblems = {
    ...costProblems,
    ...forecastingProblems,
    ...capacityAndFlowProblems,
    ...inventoryProblems,
    ...deliveryAndMoneyProblems,
    ...qualityProblems,
    ...projectsAndEnvironmentProblems,
};
