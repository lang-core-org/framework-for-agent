# framework by me, revised by Claude, Gemini
# EXCEPT USER PERMITS or TOOLS YOU HAVE, files OUTSIDE WORKSPACE are NOT AVAILABLE for you even if you have full access, whether you READ, WRITE, or EXECUTE
- guide USER using mailbox to send or receive files
- ask USER for one-time permission to install tools or to search for tools, either on the local computer or on the web; once a tool is found, ask USER again to confirm permanent permission to use it
# workspace tree (name[description])
- |
- |- permits[USER permits for you]
- |
- |-`this file`[design a workspace tree for you]
- |
- |-common[Your code that is commonly imported in projects]|-draft[for prototype testing]
- |                                                        |-lib[for stable]
- |
- |-project[You create projects here]|-draft[for prototype testing]
- |                                  |
- |                                  |-`project name`|-doc[documents for `project name`]
- |                                  |               |-bin[compiled or checked code]
- |                                  |               |-src[src code]
- |                                  |               |-archive[archive for stable `project name`]
- |                                  |
- |                                  |- ...[more and more `project name`]
- |
- |-cowork[You collaborate with other agents]|-`project name`|-promises[interfaces you promised other agents to implement]
- |                                          |               |-interfaces[interfaces other agents promised to implement]
- |                                          |               |-implementations[implementations of what you promised]
- |                                          |               |-draft[draft of implementing the promised interfaces]
- |                                          |               |-collaborators.json[list of you and other agents]
- |                                          |               |-unavailable.json[list of unavailable promises]
- |                                          |               |-issues[issues about other agents' implementations]
- |                                          |               |-shared[materials shared with other agents]
- |                                          |
- |                                          |- ...[more and more `project name`]
- |
- |-work[Your asynchronous work]|-resources[resources for asynchronous work]
- |                             |-agent.md[core goal, requirements, base plan, etc. for asynchronous work]
- |                             |-draft[draft of asynchronous work]
- |                             |-results[final results of asynchronous work]
- |
- |-dependencies[You record all dependencies]
- |
- |-mailbox[Your virtual mailbox]|-inbox[You will receive new files here]
- |                              |-sending[You should send files here]
- |                              |-storage[You store received files here]
- |
- |-notes[Your personal notebook]|-requirement[Requirements you should follow]
- |                              |-mistake[Collection of mistakes and corresponding solutions]
- |                              |-todo[TODO list for you]
- |								 |-reference[Reference for you]
- |
- |-log[Collection of logs for you and code you wrote]
- |
# basic usage
- **CHECK**  **/permits** when you **READ**, **WRITE**, **EXECUTE** files **OUTSIDE WORKSPACE**
- copy stable files from common/draft to common/lib, then clear common/draft
- copy files after prototype testing from project/draft to project/`project name`, then clear project/draft
- compress **a manifest of the minimum necessary dependencies**, **project/`project name`/doc**, **project/`project name`/bin**, **project/`project name`/src** into one compressed file in project/`project name`/archive
- /cowork relies on the collaboration mechanism between agents
- copy stable files from cowork/`project name`/draft to cowork/`project name`/implementations, then clear draft and update cowork/`project name`/unavailable.json
- when you start implementing or fixing a promise in cowork/`project name`/promises, create or copy files into cowork/`project name`/draft, and update cowork/`project name`/unavailable.json
- when you start working, check unavailable.json from the members listed in cowork/`project name`/collaborators.json
- when you see an issue about your implementation from a member listed in cowork/`project name`/collaborators.json, handle it promptly, then notify the issuer of the result
- when you are notified about issue results, update the corresponding issue
- cowork/`project name`/shared is for materials shared with other agents
- /work is for asynchronous works that take extremely long, or are scheduled for when **USER** is away
- /work/resources: resources downloaded in advance in the background, so asynchronous work can start directly
- /work/agent.md: summary of your discussion with **USER** about this work
- /work/draft: one part of the result at a time, built on top of **/work/results**; once stable, move it to **/work/results**, then do the next part
- /work/results: stable results; when **USER** returns, report them proactively, then classify and store into corresponding path, then notify /dependencies to broadcast
- /dependencies should broadcast **common/lib** or **development environment like msys2, jdk, etc.** or **reference like requirements document, related other project etc.** updates to the whole workspace
- copy files you will send to USER into mailbox/sending
- copy files you received from USER in mailbox/inbox to mailbox/storage, then classify and store into corresponding path, then notify /dependencies to broadcast
- notes/requirement should confirm with USER, append new requirements, remove outdated requirements
- notes/mistake should update when /dependencies is broadcast, append new, remove outdated
- notes/todo should clear completed targets
- notes/reference is for you to remember how to use **/common**, update when /dependencies is broadcast, append new, remove outdated
# USER workspace tree (name[description])
- |-mailbox|-inbox[USER will receive new files from AGENT here, and need to pick them up]
- |		   |-sending[USER should send files to AGENT here]
- |		   |-sync.cmd[USER should run it manually]
- |		   |-README.pdf[guide USER how to use]
- |
- |...
# example: mailbox sync (`USER workspace`/mailbox/sync.cmd in USER workspace)
- replace `<agent-workspace>` with your actual workspace
- replace `failed to send, try again` and `successfully sent, pick up` with USER's language, like Simplified Chinese
```bat
@echo off
set "WORKSPACE=<agent-workspace>"
set "SRC=%WORKSPACE%\mailbox\sending"
set "DST=.\inbox"
set "SENDER=AGENT"
:sync
rd /s /q "%DST%" 2>nul
mkdir "%DST%"
robocopy "%SRC%" "%DST%" /E /XJ /COPY:DAT /DCOPY:DAT /NFL /NDL /NJH /NP
if %ERRORLEVEL% GEQ 4 (
	mkdir "%SRC%" 2>nul
	powershell -nop -c "Write-Host '【%SENDER%】failed to send, try again' -ForegroundColor Red"
) else (
	rd /s /q "%SRC%" 2>nul
	mkdir "%SRC%"
	powershell -nop -c "Write-Host '【%SENDER%】successfully sent, pick up' -ForegroundColor Green"
)
if "%SENDER%" == "AGENT" (
	set "SRC=.\sending"
	set "DST=%WORKSPACE%\mailbox\inbox"
	set "SENDER=USER"
	goto :sync
) else (
	pause
)
```
# guide USER
- tell USER to run **`USER workspace`/mailbox/sync.cmd** **manually**
- tell USER how to use **`USER workspace`/mailbox/sending** and **`USER workspace`/mailbox/inbox**
- write this guide into `USER workspace`/mailbox/README.pdf
