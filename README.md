# Study Space

A revision app for Fundamentals in Machine Learning, Computer Vision and Ethics. Pick your subjects, tell Pip when you can study, and get a personal timetable. You can change your choices later.

**Already set up?** Open the extracted folder and double-click **Start Study Space.command** on Mac or **Start Study Space.bat** on Windows. Keep the small terminal window open while you study.

![Study Space dashboard with a sample student's agenda and module progress](docs/dashboard.png)

## First time here?

You need a computer, a recent browser and Python 3.9 or newer. Python runs the app for you. You won't need to write code. The main app works offline after setup. AI tutoring is optional.

1. Accept your invitation to the private repository and sign in to GitHub with the invited account.
2. [Download the app ZIP](https://github.com/ahthini/study-space/archive/refs/heads/main.zip). Alternatively, use the green **Code** button above and choose **Download ZIP**.
3. Follow the instructions below for your computer. **Keep the whole folder together.** The launcher needs the other files.

### Mac

1. In Finder, open **Downloads**. Double-click the ZIP if it hasn't already expanded.
2. Move the extracted **study-space-main** folder somewhere permanent, such as Documents.
3. If you don't already have Python 3, install the current Python 3 release from [Python for macOS](https://www.python.org/downloads/macos/). Open the downloaded installer and follow the prompts.
4. Inside **study-space-main**, double-click **Start Study Space.command**. Terminal opens, followed by your browser. If macOS prevents launch, see [Troubleshooting](#troubleshooting).
5. For a shortcut, drag the folder to the folder side of the Dock, next to the Bin. Open it and select the launcher when you want to study.

### Windows

1. In File Explorer, open **Downloads**. Right-click the ZIP, choose **Extract All**, and put the extracted folder in Documents.
2. If you don't already have Python 3, install it from [Python for Windows](https://www.python.org/downloads/windows/). If the installer offers **Add Python to PATH**, tick it. If you installed the Python install manager, make sure a Python 3 runtime is installed too.
3. Open the extracted folder. Double-click **Start Study Space.bat**. If extensions are hidden, look for the file whose type is **Windows Batch File**.
4. A small command window opens and the app starts in your browser. For a desktop shortcut, right-click the launcher, choose **Show more options** if needed, then **Send to → Desktop (create shortcut)**.

## Build your first plan

![Setup screen with a fictional student named Sam](docs/setup.png)

1. Enter a nickname. Pick one, two or all three modules. Leave completed modules unticked.
2. Check each exam date against your personal timetable. The starting dates are for January 2027.
3. Enter up to two study start times per day. Clear both time boxes for a regular day off. Allow enough time for the full guide, including breaks. The planner checks for at least one hour between starts.
4. Add any extra days off using year-month-day, separated by commas. For example, `2026-12-25, 2027-01-01`.
5. Select **Build my timetable**. Check the **Unscheduled** section if it appears. Open **My settings** to adjust your availability.

Your plan updates as you finish work. Missed sessions return to the queue on the next day. Exam days are kept free and the day before each exam is restricted to that subject. You can still open any selected guide from **Workbook library**. Removing a module from your plan hides it and preserves progress.

## How to study

| What you want to do | Where to go |
| --- | --- |
| Start today's work | Choose a title in **Today's agenda**. The box beside it marks the whole session complete. |
| Finish a workbook | Tick the lesson checks as you go, or use **Mark complete** at the top. **Dashboard** takes you back. |
| Study for a few minutes | Expand **Optional practice**. Choose your energy level. Pip considers missed questions, due reviews and your plan. |
| Understand a calculation | Open **Practice Room → Maths Lab**. Try a worked example, guided steps, an independent attempt or timed practice. |
| Revise a specific topic | Filter Practice Room by module or week. Review mistakes and due questions. Written marking uses suggested answers and self-assessment. |
| Experiment | Use the interactive diagrams for your selected modules. |
| See the bigger picture | Open **Calendar overview** or **Upcoming sessions**. |
| Unlock themes | Open **Themes and levels**. The 25 levels adjust to the modules selected. |
| Find help later | Select **How to** in the header. |

The progress ring counts today's completed scheduled work. The daily XP target allows 25 XP per workbook. Completing all lesson checks adds 100 XP. Workbook quizzes reward correct first attempts and perfect rounds. Optional Practice Room drills don't add XP or occupy timetable slots.

### Focus with Pip

![Study Room timer and sound controls](docs/room.png)

Open **Study Room** for a 25-minute focus timer and 5-minute break. Press Start for each interval. Completed focus periods count towards today's minutes. Choose rain, fireplace, waves or coffee shop and press **Play sound**. Close the room to study while the sound continues. Use the toolbar above a workbook to pause or adjust the volume. Reloading the tab ends playback and resets an unfinished timer.

### Optional AI tutor

Skip this section if you only want the workbooks, practice questions and timer.

1. Install [Ollama](https://ollama.com/download) on your computer and open it.
2. In Terminal on Mac or PowerShell on Windows, run `ollama pull qwen2.5:1.5b` once. This downloads a model and needs internet access and disk space.
3. Keep Ollama running. Start Study Space using the normal launcher.
4. In a guide, highlight a short passage, choose **Ask Pip**, type a question and send it. Without a selection, Pip receives the page title.

The app sends the passage and question to Ollama on your own computer. Pip can make mistakes. Compare its explanation with the worked solution and course materials. No shared AI server or paid key is required.

## Close, reopen and update

- **Close** the browser tab. In the small terminal window, press **Ctrl+C** and close the window.
- **Reopen** by double-clicking the same launcher. Use the same browser profile and [local address](http://127.0.0.1:8513/) each time.
- **Back up** using **How to → Save backup**. Store the JSON file privately outside the app folder.
- **Update** by backing up, stopping the app and downloading a fresh ZIP from this repository. Extract it into a new folder. Start the new copy and check your progress before removing the previous folder. Recreate any shortcuts.
- **Move computers** using **Restore backup** on setup or in **How to**. Restoring replaces the current local data. Only use backups you created yourself.

Your plan and scores live in this browser profile on this device. Clearing site data or closing a private browsing session can erase them. Use separate browser profiles if sharing a computer. There is no automatic phone sync, login startup or public website. Your GitHub account is for downloading updates. Never commit a backup to the repository.

## Troubleshooting

| Problem | What to try |
| --- | --- |
| The repository gives a 404 | Sign in with the account that received the invitation. Check that you accepted it. |
| Python is missing | Install Python 3.9 or newer using the links above. Close and reopen the launcher. |
| Mac says the launcher cannot run | Check that you downloaded the trusted repository. Open Terminal, type `cd ` with a space, drag the extracted folder into Terminal, press Return, then run `python3 start.py`. Leave system protections enabled. |
| Windows closes the launcher or blocks it | Confirm the folder is extracted. In File Explorer, open the folder containing start.py, type `powershell` into the address bar and press Enter. Run `py -3 start.py` or `python start.py`. On a managed computer, ask IT about restrictions. |
| The browser didn't open | While the launcher is running, open [Study Space locally](http://127.0.0.1:8513/). Opening index.html directly won't start all features. |
| Port 8513 is busy | Check for another running copy. Stop the previous launcher with Ctrl+C before starting again. |
| A workbook takes longer than the gap between starts | Move the second start later in My settings. Duration labels are estimates. |
| Progress looks empty | Check the browser profile and address first. Restore your personal backup if needed. |
| Ask Pip is unavailable | Check that Ollama is running and the named model finished downloading. The rest of the app works independently. |

This is an unofficial study aid. Check exam instructions and answers against the course portal. Ethics includes weeks 1–9. Check later teaching material separately. Original university PDFs and recordings are excluded.
