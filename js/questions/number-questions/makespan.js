/**
 * Fresh-number questions for code word 28: makespan.
 * The keys 3, 4 and 5 are the difficulty levels. Each function returns a new question every time it runs.
 */
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber } from '../../helpers/format.js';
import { randomStep } from '../../helpers/random.js';

export const makespan = {
    3: () => {
        const startHour = randomStep(6, 12);
        const duration = randomStep(2, 9);
        const clockTime = (hour) => String(hour).padStart(2, '0') + ':00';
        return makeNumberQuestion({
            question: `The first job in a batch begins at ${clockTime(startHour)} and the last job ends at ${clockTime(startHour + duration)}. How long is the makespan?`,
            answer: duration,
            mistakes: [
                {
                    value: startHour,
                    why: 'That’s the start time, not a length of time.',
                },
                {
                    value: startHour + duration,
                    why: 'That’s the end time, not a length of time.',
                },
                {
                    value: 24 - duration,
                    why: 'That counts to midnight.',
                },
                {
                    value: duration + 1,
                    why: 'Count the gap between the two times.',
                },
            ],
            format: (value) => formatNumber(value) + (value === 1 ? ' hour' : ' hours'),
            explanation: `Finish − start = ${startHour + duration} − ${startHour} = ${duration}.`,
        });
    },

    4: () => {
        const job1 = randomStep(20, 50, 5);
        const job2 = randomStep(30, 60, 5);
        const job3 = randomStep(15, 40, 5);
        const total = job1 + job2 + job3;
        return makeNumberQuestion({
            question: `One machine runs three jobs back to back, taking ${job1}, ${job2} and ${job3} minutes. How long from first start to last finish?`,
            answer: total,
            mistakes: [
                {
                    value: Math.max(job1, job2, job3),
                    why: 'That’s only the longest job.',
                },
                {
                    value: total / 3,
                    why: 'That’s the average job, not the total.',
                },
                {
                    value: job1 + job2,
                    why: 'That leaves out one job.',
                },
                {
                    value: (job1 + job1 + job2 + total) / 3,
                },
            ],
            format: (value) => formatNumber(value) + ' min',
            explanation: `On one machine the span is the sum: ${job1} + ${job2} + ${job3} = ${total}. The longest job alone isn't enough.`,
        });
    },

    5: () => {
        const jobXMachine1 = randomStep(2, 4);
        const jobXMachine2 = randomStep(5, 7);
        const jobYMachine1 = randomStep(3, 6);
        const jobYMachine2 = randomStep(2, 5);
        const jobXDone = jobXMachine1 + jobXMachine2;
        const jobYLeavesMachine1 = jobXMachine1 + jobYMachine1;
        const jobYStartsMachine2 = Math.max(jobXDone, jobYLeavesMachine1);
        const makespan = jobYStartsMachine2 + jobYMachine2;
        return makeNumberQuestion({
            question: `Every job visits machine 1, then machine 2. Job X needs ${jobXMachine1} h, then ${jobXMachine2} h. Job Y needs ${jobYMachine1} h, then ${jobYMachine2} h. X goes first. When is everything done, counting from zero?`,
            answer: makespan,
            mistakes: [
                {
                    value: jobXMachine1 + jobXMachine2 + jobYMachine1 + jobYMachine2,
                    why: 'Assumes nothing overlaps. Both machines can work at once.',
                },
                {
                    value: jobYLeavesMachine1 + jobYMachine2,
                    why: 'Forgets that job Y may have to wait for machine 2.',
                },
                {
                    value: jobXMachine1 + jobYMachine1 + jobXMachine2,
                    why: 'Leaves out Y’s time on machine 2.',
                },
                {
                    value: jobXDone,
                    why: 'That’s when job X finishes, not everything.',
                },
            ],
            format: (value) => formatNumber(value) + ' h',
            explanation: `X leaves machine 2 at ${jobXDone}. Y leaves machine 1 at ${jobYLeavesMachine1}, so it starts machine 2 at ${jobYStartsMachine2} and finishes at ${makespan}.`,
        });
    },
};
