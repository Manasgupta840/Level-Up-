## Explanation

Data mining finds useful patterns in large sets of data.

### Main tasks

| Task | Labels needed? | Example |
| Classification | Yes | Will this loan be repaid, yes or no? |
| Regression | Yes | What will the price be? |
| Clustering | No | Group similar customers |
| Association rules | No | Bread buyers also buy butter |
| Outlier detection | Usually no | Unusual card payments |

Learning with labels is **supervised**. Without them it is **unsupervised**.

### Training and testing

Data is split into a training set and a test set. **Overfitting** means the model does well on training data and poorly on new data. **Underfitting** means it does poorly on both. **Cross-validation** repeats the split several times for a fairer result.

### Measuring a classifier

TP, FP, FN and TN count true positives, false positives, false negatives and true negatives.

- Accuracy = (TP + TN) ÷ all
- Precision = TP ÷ (TP + FP): of those we flagged, how many were right?
- Recall = TP ÷ (TP + FN): of the real ones, how many did we find?
- F1 = 2 × precision × recall ÷ (precision + recall)

### Association rules

For a rule A → B with N transactions:

- Support = count of A and B together ÷ N
- Confidence = count of A and B together ÷ count of A
- Lift = confidence ÷ (count of B ÷ N)

Lift above 1 means they occur together more often than by chance. **Apriori** uses this fact: every subset of a frequent itemset is also frequent.

### K-means

1. Choose K starting centres.
2. Put each point with its nearest centre.
3. Move each centre to the average of its points.
4. Repeat until nothing changes.

**Decision trees** choose the split with the best information gain or Gini index.

## Worked example

**Part 1.** Out of 500 transactions, 200 contain tea, 125 contain sugar and 100 contain both. Study the rule tea → sugar.

1. Support = 100 ÷ 500 = 20%.
2. Confidence = 100 ÷ 200 = 50%.
3. Sugar alone occurs in 125 ÷ 500 = 25% of transactions.
4. Lift = 50% ÷ 25% = **2**. Tea buyers are twice as likely as average to buy sugar.

**Part 2.** A test for a rare fault gives TP = 30, FP = 20, FN = 10 and TN = 940.

1. Precision = 30 ÷ 50 = **0.60**.
2. Recall = 30 ÷ 40 = **0.75**.
3. Accuracy = 970 ÷ 1000 = **0.97**.

A model that never reports a fault would still have an accuracy of 0.96. This shows why accuracy is misleading when one class is rare.

**Part 3.** Points 1, 3, 8, 12 with starting centres 1 and 3. First, 1 goes to centre 1, and the others go to 3, whose average is 23 ÷ 3 ≈ 7.67. Now 3 is nearer to 1, so the groups are {1, 3} and {8, 12}. The final centres are **2 and 10**.

## Common exam traps

- **Confidence is not symmetric.** A → B and B → A usually differ. Support and lift are the same both ways.
- **High confidence can be meaningless.** If B is in almost every transaction, look at lift.
- **Precision divides by what was predicted. Recall divides by what is real.**
- **Classification needs labels, clustering does not.**
- **K in K-means is the number of clusters,** and you must choose it.

## Quick revision points

- Supervised: classification, regression. Unsupervised: clustering, association.
- Overfitting: good on training data, poor on new data.
- Precision = TP ÷ (TP + FP). Recall = TP ÷ (TP + FN).
- Confidence(A → B) = support(A, B) ÷ support(A).
- Lift above 1: positive link.
- Apriori: subsets of frequent itemsets are frequent.
- K-means: assign, average, repeat.
- Decision trees use information gain or Gini index.
