# 精读笔记索引

每个 Zotero collection 对应一个索引文件，用 Dataview 汇总该目录下的 `literature-note`：

````markdown
```dataview
TABLE
  author AS 作者,
  year AS 年份,
  key_finding AS 核心发现
FROM "精读笔记/<collection>"
WHERE type = "literature-note"
SORT file.name ASC
```
````
