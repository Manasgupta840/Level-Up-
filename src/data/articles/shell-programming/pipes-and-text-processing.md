## Explanation

### Redirection

| Written as | Meaning |
| `cmd > f` | Output to a file, replacing it |
| `cmd >> f` | Add to the end |
| `cmd < f` | Input from a file |
| `cmd 2> f` | Errors to a file |
| `cmd > f 2>&1` | Output and errors to the same file |

A **pipe**, the vertical bar, sends the output of one command to the input of the next. `tee f` writes to a file and passes the data on.

A **here document** gives several lines as input: `cat << END`, the lines, then `END`. If END is quoted, variables inside are not replaced.

### Filters

| Command | Use |
| `cat` | Show files |
| `wc -l`, `-w`, `-c` | Count lines, words, bytes |
| `sort -n`, `-r`, `-k2` | Sort by number, in reverse, by field 2 |
| `uniq -c` | Join equal **neighbouring** lines and count them |
| `cut -d: -f1` | Take field 1, with `:` between fields |
| `tr 'a-z' 'A-Z'` | Replace characters |
| `tr -d`, `tr -s` | Delete characters, squeeze repeats |

### grep

`grep pattern file` prints matching lines. `-i` ignores case, `-v` shows lines that do **not** match, `-c` counts lines, `-n` adds line numbers, `-r` searches directories, and `-E` allows extended patterns.

### sed

- `s/a/b/` replaces the first match on each line, and `s/a/b/g` replaces all.
- `sed '2d'` deletes line 2, and `sed -n '2,4p'` prints only lines 2 to 4.

### awk

awk works on fields: `$1` is the first and `$0` is the whole line. `NR` is the line number and `NF` the number of fields. `-F,` sets the separator. `END` runs after the last line.

### find

`find /var -name "*.log" -mtime -7 -size +1M` finds files by name, age and size.

## Worked example

```bash
cat > trades.csv << 'END'
asha,buy,300
ravi,sell,150
asha,sell,200
meena,buy,400
ravi,buy,50
asha,buy,100
END
cut -d, -f1 trades.csv | sort | uniq -c | sort -rn | awk '{ print $2, $1 }'
awk -F, '$2 == "buy" { s += $3 } END { print s, NR }' trades.csv
grep -v buy trades.csv | sed 's/,/ /' | head -1
grep -c '^r' trades.csv
```

1. The first pipeline takes names, sorts them so that equal names are together, counts them, and puts the largest count first.
2. awk adds the third field for buy rows: 300 + 400 + 50 + 100 = 850. NR counts all 6 lines.
3. Lines without buy are the two sell rows. sed replaces only the first comma, and head keeps the first line.
4. Two lines start with r.

**Output:** `asha 3 ravi 2 meena 1 850 6 ravi sell,150 2`

## Common exam traps

- **`uniq` sees only neighbouring lines.** Sort first.
- **`sort` compares text by default,** so 10 comes before 9. Use `-n` for numbers.
- **`sed s/a/b/` changes only the first match on each line.** Add `g`.
- **`grep -c` counts lines, not matches.**
- **`2>&1` must come after `> file`.** In the other order, errors still go to the screen.
- **NR in END is the number of all lines,** not of matching ones.

## Quick revision points

- `>` replaces, `>>` adds.
- `2>` is for errors.
- A pipe joins commands.
- sort before uniq.
- grep: -i, -v, -c, -n, -E.
- sed: s/old/new/g.
- awk: $1, NR, NF, -F.
- cut: -d separator, -f field.
