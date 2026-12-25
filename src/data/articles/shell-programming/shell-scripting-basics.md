## Explanation

A **shell** is a program that reads commands and runs them. A **shell script** is a text file of commands that run one after another.

Common shells are `sh` (the original Bourne shell or a compatible one), `bash`, `ksh`, `zsh` and `csh`. `cat /etc/shells` lists the login shells available, and `echo $SHELL` shows your own login shell.

### A first script

```bash
#!/bin/bash
# This script greets the user
echo "Hello"    # a comment after a command
```

**Output:** `Hello`

- The first line, called the **shebang**, names the program that runs the script. It must be the very first line.
- Everything after `#` is a comment, except for the shebang.

### Running it

| Command | Needs execute permission? | Runs in |
| `./s.sh` | Yes | A new shell |
| `bash s.sh` | No | A new shell |
| `source s.sh` or `. s.sh` | No | The current shell |

Give permission with `chmod +x s.sh`. The `./` is needed because the current directory is normally not in `PATH`.

### Several commands on one line

| Written as | Meaning |
| `a; b` | Run a, then b |
| `a && b` | Run b only if a succeeds |
| `a &` | Run a in the background |

Two vertical bars between commands mean: run the second only if the first fails.

### Finding errors

- `bash -n s.sh` checks the syntax without running.
- `bash -x s.sh` shows each command as it runs.
- `set -e` in a script makes it stop when a command fails.

## Worked example

This script shows the difference between running a script in a new shell and in the current one.

```bash
echo 'x=9; cd /' > change.sh
x=1
bash change.sh
echo "after bash: $x"
source change.sh
echo "after source: $x $(pwd)"
```

1. The first line writes a small script with two commands.
2. `bash change.sh` starts a new shell. x becomes 9 there, and that shell then ends. Here x is still 1.
3. `source` runs the same commands in the current shell. Now x is 9, and the directory has changed to /.

**Output:** `after bash: 1 after source: 9 /`

This is why a script run in the usual way cannot change the directory of your terminal, and why settings files such as `.bashrc` are loaded with `source`.

## Common exam traps

- **"Permission denied" usually means that execute permission is missing.** Use `chmod +x`.
- **"Command not found" for your own script** often means that `./` is missing.
- **The shebang is ignored when you write `bash s.sh`.** You have already chosen the shell.
- **`sh` may not support bash features** such as arrays and `[[ ]]`.
- **A file extension is not needed.** `.sh` is only a habit.

## Quick revision points

- Shebang: `#!/bin/sh` or `#!/bin/bash`, on the first line.
- `#` starts a comment.
- `chmod +x` makes a script executable.
- `./s.sh` runs it in a new shell.
- `source` runs it in the current shell.
- `/etc/shells` lists login shells.
- `bash -x` shows each step.
