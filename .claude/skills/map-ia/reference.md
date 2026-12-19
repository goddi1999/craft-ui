# Map IA: reference

## Card sort and tree test

| | Card sort | Tree test |
| --- | --- | --- |
| Kind | Generative: it produces ideas | Evaluative: it checks a structure |
| Question | How do users group and name things? | Can users find things in this structure? |
| Material | One card per item | The tree as text only, no design |
| When | Early, before a structure exists | After a draft tree exists |
| Participants | About 15 | Unmoderated, as many as the tool allows |
| Result | Groups and vocabulary, not a finished structure | First click and success per task |

Order: card sort first, then tree test.

## Card-sort kit

- **Cards:** 30–60 items from the inventory, each a thing users know, written without the current menu names.
- **Open sort** (default): participants make their own groups and name them. **Closed sort:** they sort into given groups; use it to check an existing set of categories.
- **Instructions:** "Put the cards that belong together into groups. Name each group. There is no right answer. Think aloud."
- **Read the result:** which cards always land together, which names recur, which cards nobody can place.

## Tree template

```
Home
├── Orders
│   ├── Open orders
│   ├── Returns
│   └── Export
├── Customers
└── Settings
    ├── Profile
    └── Billing
```

## Writing tree-test tasks

- Describe a goal, not a place: "You want last month's sales as a spreadsheet. Where would you go?"
- Avoid every word that appears in a label on the expected path.
- One correct destination per task (two only when the tree cross-links on purpose).
- Cover the most frequent tasks first, then the ones you worry about.

| Task | Expected path |
| --- | --- |
| You want last month's sales as a spreadsheet. | Orders › Export |

## Progressive disclosure

- Show the core options; reveal advanced ones on request.
- Decide what is primary from task analysis or usage data, then test it.
- The control that reveals must say what is behind it ("Advanced shipping options", not "More").
- More than two levels usually hurts.
- A wizard works when its steps are independent of each other.

## Sources

- https://www.nngroup.com/articles/card-sorting-tree-testing-differences/
- https://www.nngroup.com/articles/progressive-disclosure/
- https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/ (about 15 participants for card sorting)
- Laws of UX: Mental Model, Hick's Law, Miller's Law, Serial Position Effect
