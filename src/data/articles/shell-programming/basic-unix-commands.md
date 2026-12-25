## Explanation

### Files and directories

| Command | Use |
| `pwd`, `cd dir` | Show or change the directory |
| `ls -la` | List all files with details, hidden ones too |
| `mkdir -p a/b` | Make directories, with parents |
| `cp f g`, `cp -r d e` | Copy a file, copy a directory |
| `mv a b` | Move or rename |
| `rm f`, `rm -r d` | Delete a file, delete a directory |
| `touch f` | Create an empty file or update its time |
| `head -5 f`, `tail -5 f` | First or last 5 lines |
| `tail -f f` | Follow a growing file |
| `man cmd` | Show the manual |

Files whose names start with a dot are hidden from plain `ls`.

### Permissions

`ls -l` shows ten characters, such as `-rwxr-x--x`. The first is the type: `-` file, `d` directory, `l` link. Then come three groups: owner, group, others.

Add the numbers: **r = 4, w = 2, x = 1**. So `rwxr-x--x` is 751.

- `chmod 640 f` sets exact permissions, and `chmod g+w f` adds one.
- **umask** removes permissions from new files. They start at 666 and directories at 777.
- **setuid** (4000) runs a program with the rights of the file's owner. The **sticky bit** (1000) on a directory lets only a file's owner, the directory's owner or root delete it.

### Links

| | Hard link `ln a b` | Symbolic link `ln -s a b` |
| Is | Another name for the same data | A pointer to a path |
| If a is deleted | Data still available | Broken |
| Across file systems | No | Yes |

### Processes

`ps` lists processes, `top` shows them live, and `cmd &` runs in the background. `kill PID` sends TERM (15), which a program can handle. `kill -9 PID` sends KILL, which it cannot.

### cron

A line has five fields and a command: **minute, hour, day of month, month, day of week** (0 is Sunday).

## Worked example

**Part 1.** With `umask 022`, a new file gets 666 − 022 = **644** (`rw-r--r--`) and a new directory gets 777 − 022 = **755** (`rwxr-xr-x`).

**Part 2.** Follow the permissions and links.

```bash
echo data > a
chmod 754 a
chmod u-x,o+w a
ls -l a | cut -c1-10
ln a hard
ln -s a soft
mv a b
cat hard
cat soft 2> /dev/null || echo "soft is broken"
```

1. 754 is `rwxr-xr--`. Taking x from the owner and giving w to others makes `rw-r-xrw-`.
2. After the rename, `hard` still leads to the data. `soft` points to the name a, which no longer exists.

**Output:** `-rw-r-xrw- data soft is broken`

**Part 3.** Read these cron lines.

| Line | Runs |
| `0 9 * * 1-5` | 9:00 am, Monday to Friday |
| `*/15 * * * *` | Every 15 minutes |
| `45 23 1 * *` | 11:45 pm on the 1st of each month |

## Common exam traps

- **`rm` does not use a recycle bin.** Deleted files are gone.
- **`cp` needs `-r` for directories.** `mv` does not.
- **umask clears bits.** With umask 027, files get 640. Plain subtraction can mislead when a digit is odd: umask 033 also gives files 644.
- **x on a directory means permission to enter it.**
- **In cron, minute comes first,** then hour.
- **`mv` over an existing file replaces it** without asking, unless you use `-i`.

## Quick revision points

- ls, pwd, cd, cp, mv, rm, mkdir.
- r = 4, w = 2, x = 1.
- Order: owner, group, others.
- New files: 666 less umask. Directories: 777 less umask.
- Hard link: same data. Symbolic link: a path.
- kill: signal 15. kill -9 cannot be caught.
- cron: minute, hour, day, month, weekday.
- `tail -f` follows a log.
