# KU Cards: what this pull request does not know

<!-- Written by scripts/generate.mjs in ku-cards-gate. The questions are from KU Cards 0.1.0 by Vicente Opaso, CC BY-NC 4.0 with an additional permission: https://github.com/vicenteopaso/ku-cards -->

KU Cards (short for Known Unknowns Cards) are questions about what the author of a change does not know. Answer them in the description of every pull request or merge request you open or update. In some pipelines they go into a file instead: see [where the answers go](#where-the-answers-go). A check reads the answers next to the diff, and the reviewer reads them first.

## Answer this every time

- **KU-14** What did you assume and never check? "Nothing" is allowed if it is true.

## Answer two more

Which two depends on `"shuffle"` in the settings of the check. They are in `.github/ku-cards.json`, or in `.ku-cards.json` outside GitHub. If neither file is there, or `"shuffle"` is `false` or not in it, there is no shuffle.

**Without a shuffle,** they are always these:

- **KU-15** Which test would fail if you were wrong, and did you run it? A sentence, also when no test covers it.
- **KU-16** What did you add that nobody asked for? "Nothing" is allowed if it is true.

**With a shuffle,** the check draws two from KU-15 to KU-26 for each pull request. Nobody knows them before it is open:

1. Open the pull request with the answers that you can give.
2. Read which two the check has drawn. It fails or warns until they are answered.
3. Add your answers. If one has nothing to say, write "Nothing" or "n/a", and the check draws another, once.

With a shuffle, the settings can also name another card than KU-14 for every time.

## Answer these when the diff does it

| Card      | When the diff                                                                                  | Question                                                  | Name this in the answer              |
| --------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------ |
| **KU-01** | adds a package, or an action from another owner                                                | What did you add that someone else maintains?             | the package                          |
| **KU-02** | adds or changes a migration, a table or a schema file                                          | What happens to the data that already exists?             | the table, a column or the file      |
| **KU-03** | calls a new host, or adds the client library of a known service                                | What happens when the service you now call says no?       | the host or the service              |
| **KU-04** | skips, removes or empties a test, or lets a test step fail in CI                               | Which test did you silence, and what was it checking?     | the test or its file                 |
| **KU-05** | widens access: workflow tokens, cloud or cluster roles, grants, code owners                    | Who can do something now that they could not do before?   | the permission, the role or the file |
| **KU-06** | reads an environment variable or secret that was not there before                              | What has to be set before this runs anywhere but here?    | the variable                         |
| **KU-07** | removes or changes something in an API description, a schema or the entry points of a package  | Who already calls this, and what breaks for them?         | the field, the path or the file      |
| **KU-08** | removes or loosens a check: a CI step, a hook, a threshold, a lint rule                        | What does the pipeline no longer stop?                    | the step, the setting or the file    |
| **KU-09** | deletes a source file or an exported name                                                      | What did you delete, and how do you know nobody needs it? | the name or the file                 |
| **KU-10** | catches an error and drops or only logs it, or ignores a failing command                       | Which failure will nobody hear about now?                 | what fails, or the file              |
| **KU-11** | sets a timeout, retries, a batch, page or pool size, concurrency, memory or replicas           | What happens at ten times the load?                       | the setting                          |
| **KU-12** | uses a feature flag that was not there before                                                  | Who turns this off, and when is it deleted?               | the flag                             |
| **KU-13** | adds vendored or minified code, a licence header with another name, or code copied from a page | Where does this code come from, and may you use it?       | the source or the file               |

If the diff contains several, name each one. From six on, five are enough.

## Answer one of these when it helps

Never required. If one of them has an honest answer that a reviewer would want to know, write it down too.

- **KU-17** What did you not understand, and work around?
- **KU-18** Which instruction did you not follow, and why?
- **KU-19** What would you change with one more day?
- **KU-20** Which part are you least sure of?
- **KU-21** What did you try that did not work?
- **KU-22** Which input would break this?
- **KU-23** What did you look up, and what did you only remember?
- **KU-24** What does this make slower, larger or harder?
- **KU-25** Which name did you invent, and who else will understand it?
- **KU-26** What is only half finished?

For example, under `### KU-20`: The rounding in `splitBill`. It passes for two and three people. I worked out four by hand and am not certain.

## How to write an answer

Use a heading with the number of the card, and write the answer under it:

```markdown
## Known unknowns

### KU-01 What did you add that someone else maintains?

Added `date-fns` for time zone maths. One maintainer team, last release two months ago. I did not check its licence.
```

- Write what you did not check, not that everything is fine. "I do not know" is a good answer when you say what it is that you do not know.
- Never make up an answer to get past the check. The check cannot tell, but a reviewer will rely on it.
- Say what you ran and what you only read.
- Two or three sentences are enough.
- "TODO", "n/a" and text inside HTML comments do not count.
- When you push more commits, read your answers again and correct them.

## Read your answers again

An answer may uncover something to do: a case that nobody tried, a test that is missing, a change that belongs elsewhere. Do not leave it at that. Before you open or update the pull request, read each answer again. When one calls for action, do one of these:

1. Change it in this pull request, and correct the answer.
2. Open an issue, and link it below the answer, such as `Follow-up: #58`.
3. Say below the answer why it can stay, such as `Follow-up: none, the button is hidden until it works.`

Not yours to decide? Write `Follow-up: open` and who decides. Then it stays at the top until somebody has.

The check points to answers that call for action, but it finds only some of them.

## Read what the check says, also when it passes

Read it after each push and each edit: on GitHub the comment, elsewhere the log of the job. A check that passes can still point to an answer that calls for action. Deal with it before you hand over the pull request.

## Where the answers go

- **On GitHub,** into the description. An edit starts the check again, so you need no new commit.
- **On GitLab,** into the description as well, if the job uses `--description-file`, as our setup does. An edit starts nothing there: run the job again.
- **In any other pipeline,** see whether the job uses `--description-file`. If it does not, the check cannot see the description. Add a file such as `docs/known-unknowns/41-order-export.md`. Start it with a heading that says what the change does, then write the answers as above.

## What stays in the repository

Answers in a file are merged with the change and stay. With `"ledger"` in the settings, answers in a description on GitHub stay too: after the merge, a workflow saves them as a file, so do not add one yourself. The folder is `known-unknowns`, unless `"ledger"` names another.

- Everyone who can read the code can read it, for years. Leave out keys, passwords and personal data.
- Never copy an answer from an older entry. The check compares them and refuses the same words.
- Never change, move or delete an entry that is already there. If one turns out to be wrong, say so in an answer of yours.
