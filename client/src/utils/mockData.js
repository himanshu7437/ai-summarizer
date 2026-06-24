// Mock data for demo mode
export const MOCK_SUMMARY = {
  quick: `**Data Structures & Algorithms — Quick Summary**

• **Arrays**: Fixed-size sequential collection; O(1) access, O(n) insertion
• **Linked Lists**: Dynamic size, O(n) access, O(1) head insertion
• **Stacks**: LIFO — push/pop both O(1); used in recursion, undo features
• **Queues**: FIFO — enqueue/dequeue O(1); used in BFS, job scheduling
• **Hash Tables**: Average O(1) lookup via hashing; handles collisions with chaining
• **Trees**: Hierarchical structure; BST gives O(log n) search on average
• **Graphs**: Nodes + edges; traversed via BFS (queue) or DFS (stack/recursion)
• **Sorting**: QuickSort O(n log n) avg, MergeSort O(n log n) guaranteed`,

  detailed: `**Data Structures & Algorithms — Detailed Notes**

## 1. Arrays
- Contiguous memory blocks storing same-type elements
- Zero-indexed in most languages
- **Time complexities**: Access O(1), Search O(n), Insert O(n), Delete O(n)
- **Use when**: Random access needed, size known in advance

## 2. Linked Lists
- Nodes containing data + pointer to next node
- **Types**: Singly, Doubly, Circular
- **Time complexities**: Access O(n), Search O(n), Insert O(1) at head, Delete O(1) at known node
- **Use when**: Frequent insertions/deletions, unknown size

## 3. Trees & Binary Search Trees
- Hierarchical structure with root, internal nodes, leaves
- **BST property**: Left < Root < Right
- **Balancing**: AVL trees, Red-Black trees for O(log n) guaranteed
- **Traversals**: Inorder (sorted output), Preorder, Postorder, Level-order

## 4. Algorithm Complexity (Big O)
| Complexity | Name | Example |
|-----------|------|---------|
| O(1) | Constant | Array index access |
| O(log n) | Logarithmic | Binary search |
| O(n) | Linear | Linear search |
| O(n log n) | Linearithmic | Merge sort |
| O(n²) | Quadratic | Bubble sort |`,

  exam: `**Exam-Focused Notes: DSA**

⚡ **Must Know Complexities**:
- Binary Search: O(log n)
- BFS/DFS: O(V + E)
- Dijkstra's: O((V + E) log V) with min-heap
- QuickSort: O(n log n) avg, O(n²) worst

⚡ **Common Interview Topics**:
1. Two-pointer technique
2. Sliding window
3. Dynamic programming (memoization vs tabulation)
4. Graph traversal (BFS for shortest path, DFS for backtracking)

⚡ **Key Formulas**:
- Recursion depth = O(n) space
- Fibonacci (memoized) = O(n) time, O(n) space`,

  formula: `**Key Formulas & Complexity Reference**

| Algorithm | Time (Best) | Time (Avg) | Time (Worst) | Space |
|-----------|------------|-----------|-------------|-------|
| Bubble Sort | O(n) | O(n²) | O(n²) | O(1) |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) |
| Quick Sort | O(n log n) | O(n log n) | O(n²) | O(log n) |
| Binary Search | O(1) | O(log n) | O(log n) | O(1) |
| BFS / DFS | O(V+E) | O(V+E) | O(V+E) | O(V) |

**Master Theorem** (for divide & conquer):
T(n) = aT(n/b) + f(n)`,
}

export const SUMMARY_MODES = [
  { key: 'quick', label: 'Quick Summary', desc: 'Key points only', icon: '⚡' },
  { key: 'detailed', label: 'Detailed Notes', desc: 'Full explanation', icon: '📖' },
  { key: 'exam', label: 'Exam Notes', desc: 'Exam-focused tips', icon: '🎯' },
  { key: 'formula', label: 'Formula Sheet', desc: 'Formulas & tables', icon: '🔢' },
]
