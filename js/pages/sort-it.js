import { sortSets } from '../data.js';
import { html } from '../helpers/index.js';
import { registerActions } from '../navigation/index.js';
import { startSortPractice } from '../sessions/index.js';
import { sortSetAccuracy } from '../state/index.js';
import { choiceCard } from '../components/index.js';

registerActions({
    practiceSortSet: ({ id }) => startSortPractice(sortSets.find((sortSet) => sortSet.id === id)),
    practiceMixedSort: () => startSortPractice(),
});

export const sortItPage = {
    render: () => html`
        <h1 class="page-title">Sort it</h1>
        <p class="lead">
            Real products and situations from many industries. Decide which type each one is. This is how to be
            ready when the test swaps cars for something else.
        </p>
        <div class="row">
            <button class="button" data-act="practiceMixedSort">Mixed, 15 examples</button>
        </div>
        <div class="choice-grid">${sortSets.map(sortSetCard)}</div>
    `,
};

function sortSetCard({ id, name, categories, examples }) {
    const categoryNames = categories.map((category) => category.name).join(', ');
    return choiceCard({
        action: 'practiceSortSet',
        id,
        name,
        detail: `${categoryNames}. ${examples.length} examples`,
        accuracy: sortSetAccuracy(id),
    });
}
