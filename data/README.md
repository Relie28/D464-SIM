# Study content

Every file here is JSON. Most folders have one file per competency:

| File name | Competency |
| --- | --- |
| `operations-processes` | C1, Operations Management Processes |
| `management-systems` | C2, Management Systems and Processes |
| `supply-chain` | C3, Supply Chain in Operations Management |
| `ethics-and-sustainability` | C4, Ethical and Sustainable Operations Models |
| `improving-efficiency` | C5, Processes to Improve Efficiency |

JSON is strict: use double quotes, put a comma between items, and leave no comma after the last one. Fields marked
"optional" can be left out.

**Keep every `id` and `number` as it is.** Your saved progress uses them to remember which question was which.

If you add a new file, add its name to the lists at the top of `js/data.js`.

## competencies.json

| Field | Meaning |
| --- | --- |
| `id`, `name`, `shortName`, `color` | How it's identified and shown |
| `weight` | Percent of the assessment |
| `wguResults` | What WGU said after attempts 1 and 2 |
| `startingLevel` | The level you begin at |

## pre-assessment/

WGU's 72 questions.

| Field | Meaning |
| --- | --- |
| `number` | Question number, 1 to 72 |
| `question` | The question |
| `options` | The four choices, each with `text` and `whyWrong` (left out for the right one) |
| `correctIndex` | The right option, counting from 0 |
| `attempt1`, `attempt2` | What you picked each time, counting from 0 |

## code-words/

One lesson for each pre-assessment question.

| Field | Meaning |
| --- | --- |
| `number` | The matching pre-assessment question |
| `competency`, `topic` | Where it belongs in WGU's breakdown |
| `termId` | The `id` of its main term |
| `clue` | The words in the question that give it away |
| `answer` | What the clue points to |
| `why`, `trap` | Why it's right, and the mistake to avoid |
| `note` | Optional. An extra warning |

## practice-questions/

| Field | Meaning |
| --- | --- |
| `id` | Must be unique. Ids that start with `i` show the label INDUSTRY PRACTICE |
| `codeWord` | The number of the code word it practices |
| `level` | 3, 4 or 5 |
| `question`, `explanation` | The question, and why the answer is right |
| `correct` | The right answer |
| `wrong` | Three wrong answers, each with `text` and an optional `why` |
| `termIds` | Optional. Marks a tougher question, and lists the terms to explain afterward |

## terms/

| Field | Meaning |
| --- | --- |
| `id` | Must be unique |
| `name` | The term |
| `aliases` | Optional. Other names that count as right when typed |
| `acronym`, `acronymMeaning` | Optional |
| `competency` | C1 to C5 |
| `category` | `tool`, `keyword`, `formula` or `standard` |
| `lookalikeGroup` | Terms in the same group are used as each other's wrong answers, so each group needs at least four |
| `definition`, `clue`, `example` | Write `definition` and `clue` without a period at the end |
| `startHere` | Optional. `true` puts it in the Start here list |
| `onPreAssessment` | Optional. `true` if it was on your pre-assessment |

## sort-examples/

One file per set.

| Field | Meaning |
| --- | --- |
| `id`, `name`, `question` | The set, and what it asks |
| `codeWord` | The code word it practices |
| `categories` | The choices, each with an `id` and `name`. When the id matches a term, that definition explains wrong answers |
| `examples` | Each with `text`, `category` (a category id) and `why` |

## math-skills/

The Math lab lessons. The practice problems use calculations, so they're code: see `js/questions/math-problems/`.

| Field | Meaning |
| --- | --- |
| `id` | Must match a key in the math problems |
| `name`, `group` | The skill, and the heading it's listed under |
| `codeWord` | The closest code word |
| `countsForCodeWord` | Optional. `true` if practice counts toward that code word's accuracy |
| `meaning`, `whenToUse`, `formula`, `steps`, `commonMistake` | The lesson |
| `example` | A worked example with `question`, `steps` and `answer` |
