# Study Space

**Beta** · Start at 0 XP with your own timetable. Quick Practice lets you choose **Covered topics** to review completed workbooks only. Your choice and the correct answer are identified after submission.

A revision app for Fundamentals in Machine Learning, Computer Vision and Ethics. Pick your subjects, tell Pip when you can study, and get a personal timetable. You can change your choices later.

**Installed with Setup?** Double-click **Study Space** on your desktop. The server starts when you sign in.

**Using portable mode?** Open the extracted folder and double-click **Start Study Space.command** on Mac or **Start Study Space.bat** on Windows. Keep the small terminal window open while you study.

![Dashboard with today’s agenda, revision tools and module progress](docs/agenda-preview.png)

## First time here?

You need a computer, a recent browser and Python 3.9 or newer. Python runs the app for you. You won't need to write code. The main app works offline after setup. AI tutoring is optional.

1. Open [Study Space on GitHub](https://github.com/ahthini/study-space). No invitation or GitHub account is needed to download it.
2. [Download the app ZIP](https://github.com/ahthini/study-space/archive/refs/heads/main.zip). Alternatively, use the green **Code** button above and choose **Download ZIP**.
3. Follow the instructions below for your computer. **Keep the whole folder together.** The launcher needs the other files.

### Mac

1. In Finder, open **Downloads**. Double-click the ZIP if it hasn't already expanded.
2. Move the extracted **study-space-main** folder somewhere permanent, such as Documents.
3. If you don't already have Python 3, install the current Python 3 release from [Python for macOS](https://www.python.org/downloads/macos/). Open the downloaded installer and follow the prompts.
4. Double-click **Setup.command**, enter **1** and press Return. If blocked, see Troubleshooting. Double-click the purple **Study Space** app with Pip on your desktop. To keep it in the Dock, drag the app there and leave the original in place. If Setup reports that the Pip app could not be created, use **Study Space.command** instead.

### Windows

1. In File Explorer, open **Downloads**. Right-click the ZIP, choose **Extract All**, and put the extracted folder in Documents.
2. If you don't already have Python 3, install it from [Python for Windows](https://www.python.org/downloads/windows/). If the installer offers **Add Python to PATH**, tick it. If you installed the Python install manager, make sure a Python 3 runtime is installed too.
3. Open the extracted folder. Double-click **Setup.bat**. Enter **1** and press Enter. If file extensions are hidden, choose the Windows Batch File.
4. Double-click the new **Study Space** desktop shortcut with Pip on it.

### Using a coding assistant

The link alone does not install the app. If your assistant cannot access the repository, download and extract the ZIP yourself. Open the extracted folder in a local coding tool that can run commands on your computer. A cloud workspace runs commands on its own machine. No AI tool is required.

Use the **Copy** button on the block below and paste it into **Codex desktop** or **Claude Code** on the computer where you want to study. You can skip the optional AI and phone setup.

```text
Please install Study Space from https://github.com/ahthini/study-space
on this computer. If I already opened the extracted folder, use that copy.

Read the README and inspect the installation scripts first.

- Install the required dependencies.
- Run Setup option 1 to install the app and enable automatic startup.
- Create the Pip desktop shortcut and add it to my Mac Dock or Windows taskbar.
- Help me enter my name, modules, exam dates and availability.
- Ask whether I want the free local AI tutor, including vision, before
  downloading any optional models.
- Ask whether I want to connect my phone using Tailscale. If so, guide
  me through pairing and check that my progress syncs.
- Verify that the Pip shortcut opens my dashboard and test the features
  I chose. Tell me what you couldn't verify.
- Preserve any existing progress and personal settings.
- Do not modify the GitHub repository, push changes or upload personal files.

Only if I opt in, configure Ask Pip, the built-in AI tutor.

- Install Ollama if it is not already installed.
- Run Study Space Setup option 3.
- Download the required qwen2.5:1.5b model.
- Configure Ollama to start automatically with Study Space.
- Check whether my computer supports the optional visual AI features and configure them if I choose vision.
- Test Ask Pip with a sample question and confirm it responds correctly.

Please handle as much of the setup automatically as possible, only asking me questions when necessary. Do not modify the original app's source code.
```

### What Setup does

Option 1 installs a private copy in your home folder under `.study-space/app` and starts it in the background at sign-in. On Mac this uses a LaunchAgent. Windows uses your Startup folder. You can close Setup. Keep the extracted folder for the Setup menu. Option 5 removes automatic startup, desktop shortcuts and phone access. It keeps your files and progress.

For a one-off session, skip Setup and use the **Start Study Space** launcher instead. Keep that terminal open. Stop portable mode with Ctrl+C before installing.

## Build your first plan

A new student starts at Level 1 with 0 XP. Open **Guide library** for the subjects you select. The complete collection has 32 weekly guides, three calculation workbooks and two mock exam workbooks. Extra practice stays available even if you leave it off your timetable.

![Sample setup with three modules and weekly availability](docs/plan-preview.png)

1. Enter a nickname. Pick one, two or all three modules. Leave completed modules unticked.
2. Check each exam date and time against your personal timetable. The starting dates are for January 2027.
3. Enter up to two study start times per day. Clear both time boxes for a regular day off. Allow enough time for the full guide, including breaks. The planner checks for at least one hour between starts.
4. Tick the practice option if you want maths and mock sessions in your calendar. Add any extra days off using year-month-day, separated by commas. For example, `2026-12-25, 2027-01-01`.
5. Select **Build my timetable**. Check the **Unscheduled** section if it appears. Open **My settings** to adjust your availability.

Your plan updates as you finish work. Choose start times outside work and other commitments. The planner caps scheduled work at two sessions a day. Finishing early uses your original slot. When one task fills the whole day and another is eligible, Pip can offer a second task. **Yes** brings work forward and recalculates your XP forecast. **No** keeps your plan. If work cannot fit, use Pip’s availability or short-review options. Missed sessions return to the queue on the next day. Exam days are kept free and the day before each exam is restricted to that subject. You can still open any selected guide from **Guide library**. Removing a module from your plan hides it and preserves progress.

## How to study

| What you want to do | Where to go |
| --- | --- |
| Start today's work | Choose a title in **Today's agenda**. The box beside it marks the whole session complete. |
| Finish a workbook | Tick the lesson checks as you go, or use **Mark complete** at the top. **Dashboard** takes you back. |
| Study for a few minutes | Expand **Optional practice**. Choose your energy level. Pip considers missed questions, due reviews and your plan. |
| Understand a calculation | Open **Practice Room → Maths Lab**. Try a worked example, guided steps, an independent attempt or timed practice. |
| Revise a specific topic | Filter Practice Room by module or week. Review mistakes and due questions. Written marking uses suggested answers and self-assessment. |
| Experiment | Use the interactive diagrams for your selected modules. |
| See the bigger picture | See **Study timetable** and use the weekly arrows beneath the calendars. |
| Unlock themes | Open **Themes and levels**. The 25 levels adjust to the modules selected. |
| Find help later | Select **How to** in the header. |

### Which practice should I choose?

For a first session, open a workbook in **Today’s agenda**, study one section and try the quiz. Under **Try from memory**, answer before selecting **Reveal answer**. Revisit the lesson if you need more context.

| Goal | Dashboard control |
| --- | --- |
| Spend five minutes reviewing | **Quick practice** → **Covered topics** limits questions to completed workbooks. If you haven’t completed one, choose a module instead. Use **Another question** to continue. |
| Tackle harder questions | Open **Exam-style practice** and filter by module, week, covered topics, question type or difficulty. |
| Practise under time pressure | **Revision tools → Timed mock exam**. Choose the module, minutes and question count. The mock submits when time runs out. Compare written answers with the suggested solutions. |
| Decide what to revisit | **Revision insights** shows charts by module. Use **Revision tools → Adaptive revision** to practise weaker topics. |
| Look up a formula | **Revision tools → Formula library**. Select your module and search by term or symbol. |
| Refresh a whole module | **Exam day recap** on the module card collects weekly summaries and self-checks. |

The new bank adds **400 exam-style questions** across FML (150), CV (150) and Ethics (100). Of these, 330 are available through regular practice, including the questions linked from workbook sections and weekly reviews. The other 70 first appear in timed mocks. Some questions revisit a scenario from a different angle.

Use **Hint** if you get stuck. For written questions, compare your reasoning with the model answer and choose **Got it** or **Review again** to record your attempt.

Some practice material is AI-generated. These questions are unofficial. Check disputed answers and exam rules against your course materials.

### While a workbook is open

- Press **⌘F** on Mac or **Ctrl+F** on Windows to find a term. Use **Sidebar** to jump between sections.
- Open **Calculator** to keep the question visible. Try `sqrt(3^2+4^2)` for 5. **log₁₀**, **log₂** and **ln** use different bases. Check **DEG** or **RAD** before using trigonometry. **Ans** reuses the last result. Use `sd(…)` for population standard deviation or `sdsample(…)` for sample standard deviation (divide by n−1). Expand **Vectors and statistics** for dot products, norms, 2 × 2 determinants and population standard deviation.
- **Check the result and reasoning** works offline. For a follow-up, use **Ask Pip** after setting up the optional tutor below.

### Changing your timetable

| I want to… | Where to go |
| --- | --- |
| Study more or less on one date | **Today’s agenda → Adjust workload**. Clear a start or add one, preview the proposed shifts and apply only if they suit you. |
| Change my usual hours | **My settings**. Saving new availability rebuilds future dates and can replace manual moves. |
| Move a session | Drag it onto a day in **Calendar overview**, then confirm the time. On a phone use **Timetable → Edit**. |
| Record work I did yesterday | **Timetable → Edit**. Choose the date and start time, tick **Already completed** and save. Check the updated agenda. |
| Add practice or remove a session | Use **Timetable → Add session** or **Edit → Remove from plan**. The original guide stays in the library. |
| Rebuild from my available times | **Timetable → Rebalance**. Review proposed moves and any sessions that cannot fit before applying. |
| Get reminders | **Timetable → Calendar reminders** downloads an ICS file. Import it into your calendar. Events reserve one hour with a 15-minute alert. This is a snapshot. Replace the old import after rescheduling to avoid duplicates. |

**Your own papers.** In **Timetable → Import PDF**, choose the subject and a trusted PDF up to 8 MB. Upload it, choose a date and save. The file lives under your computer’s `.study-space/materials` folder. Paired browsers can read it. A full backup while the computer is reachable includes referenced local PDFs, up to 32 MB combined. A progress-only backup taken offline does not include PDFs; keep separate copies. Removing a session does not erase the uploaded file.

### Understanding XP

The circle shows progress towards today’s XP goal. Daily XP estimates are based on remaining foundation opportunities, not predicted exam marks. Level thresholds scale with selected modules, and existing XP balances are preserved.

| Activity | XP |
| --- | ---: |
| First completion of a session | 10 |
| First independent, verified correct Foundation / Applied / Challenge answer | 5 / 10 / 20 |
| Eligible delayed recovery of a missed question | 15 |
| First exam-ready milestone for a topic | 30 |
| Reviewed qualifying timed mock | 50 per day |

Practice Room, quick recall and exam-style practice can earn these awards when the answer qualifies. Assisted answers and repeated successes do not earn duplicate independent XP. A reviewed timed mock qualifies at 20 or more configured minutes, 10 or more questions and at least 80% attempted; its practice points are not official marks. Opening a recap does not award XP.

### Focus with Pip

![Study Room with adjustable focus timer, four soundscapes and volume control](docs/study-room-preview.png)

Open **Study Room** and set **Focus minutes** from 1 to 120, or keep the 25-minute default. Press **Start** to begin. Use **Take a break** for a five-minute break.

Choose **Soft rain**, **Fireplace**, **Ocean waves** or **Coffee shop**. Press **Play sound** and adjust **Volume**. Audio continues when you close the room. Reopen **Study Room** from the workbook toolbar to change the sound or stop playback. Reloading the app stops playback and resets an unfinished timer.

### Optional AI tutor

Skip this section if you only want the workbooks, practice questions and timer.

1. Install [Ollama](https://ollama.com/download) on your computer and open it.
2. With Ollama running, open **Setup** and enter **3**. Reply **yes** to download the text model (`qwen2.5:1.5b`) and start Ollama with Study Space. You can decline the second, larger download (`gemma3:4b`) if you don't need photos. Downloads require internet, disk space and enough memory for your model. Option **4** disables future launches by Study Space.
3. Highlight the part of a workbook you want help with and select **Ask Pip**. Ask about a calculation or attach a clear photo of your working. Check that Pip read handwritten symbols correctly. Press **Enter** to send or **Shift+Enter** for a new line. Open **Quick prompts** for a worked example or select **Review my attempt** for a suggested answer and correction. Feedback is unofficial.
4. Tick **Remember this question** to keep your latest successful question for that topic. Pip also uses your practice mistakes. Use **How to → Forget remembered questions** to clear the notes. The image goes to your computer's local model and is not saved in your study backup.

### Optional phone connection

1. Install Tailscale on your own computer and phone. Connect both to your own private network. Keep your computer awake, signed in and running Study Space during setup.
2. For online-only use, open **More tools → How to → Connect a phone → Enable and show QR**. If connecting, press again after five seconds.
3. Scan with your phone camera and open the link in your browser. The private pairing link can be used once within five minutes. Use **Disconnect all phones** to revoke access.
4. Look for **Synced** before switching devices. Independent changes merge; if both devices edit the same value, the computer retains its value and saves the conflicting change for recovery. Live Pip needs a connection to your computer.

#### Offline revision on iPhone

Offline study requires a private HTTPS address, not the online-only HTTP pairing link. This setup has been tested on Mac and iPhone.

1. In Tailscale, enable MagicDNS and HTTPS certificates for your private network. Find the computer's full MagicDNS hostname (ending in `.ts.net`, with no scheme, port or slash).
2. With Study Space installed and running, create a plain text file named `offline-host` in your personal Study Space data folder (`~/.study-space/` on Mac). Enter only that hostname. Do not commit this file or your device address to GitHub.
3. A Mac administrator can run the following command in Terminal (use `tailscale serve` if the CLI is on your PATH):

   ```sh
   /Applications/Tailscale.app/Contents/MacOS/Tailscale serve --bg --https=443 http://127.0.0.1:8515
   ```

   This is private Tailscale Serve, **not Funnel**. Do not enable public sharing. See [Tailscale Serve](https://tailscale.com/docs/reference/tailscale-cli/serve) for setup options.
4. In Study Space on the computer, go to **More tools → How to → Connect a phone → Set up offline phone**. On iPhone open the private HTTPS link in Safari and enter the temporary code displayed on the computer.
5. In Safari choose **Share → Add to Home Screen**. Open the new icon while the computer is reachable, pair again if asked, and choose **Offline setup → Download workbooks for offline study**. Keep the app open until it says **Offline ready**.
6. You can now revise built-in workbooks, answer quizzes and earn XP while your computer sleeps. Reconnect Tailscale and reopen Study Space when the computer is awake to sync. Live Pip, new PDF imports and immediate sync require the computer. Imported private PDFs are not included in the offline download; keep backups.
7. When a new app version is installed, reopen Study Space with Tailscale connected and the computer awake. **Offline ready · Update available** appears when a newer version is detected. Open it and choose **Update downloaded workbooks**; if the download is interrupted, your previous complete version stays available. Reopen the app after updating. On the older offline build, update manually once using **Offline ready → Update downloaded workbooks** to receive this indicator. Check readiness before travelling; iOS can evict cached content if storage is low.


## Progress and updates

**Progress survived updates in both tests.** Keep a backup before updating.

- **Windows** — The [Windows test](https://github.com/ahthini/study-space/actions/runs/50682369690) checked installation, startup, Edge and all three modules. Reinstalling and removing shortcuts preserved the test profile.
- **Mac** — An isolated update rebuilt the desktop launcher. The automatic backup and updated progress file matched the original byte for byte. The test simulated the login service restart.

- Use one operating system account per student. Paired browsers share one plan. No progress goes to GitHub. Keep backups private.
- **Back up** with **More tools → Save backup** after sync. Full backups include locally imported PDFs (up to 32 MB total); if the computer is unavailable, the progress-only fallback visibly excludes them. Restore validates the plan before replacing browser data. Keep original PDFs separately for extra safety. Your computer stores progress in `~/.study-space/state.json` (Windows `%USERPROFILE%\.study-space\state.json`). Local browser storage also holds a copy. **Restore** replaces data and syncs it to paired devices. Only restore your own files.
- **Easiest update**. Save a backup, close study tabs, download a fresh ZIP from the same repository and run the new **Setup → 1**. Reopen the desktop shortcut. Installation keeps progress separately and saves a copy of existing state.
- **Git users**. With Git installed, choose **Setup → 2** to fetch the main branch. Review the latest commit and type **yes** to install. Option **6** toggles a daily version check after a Git install. It needs saved Git access in the background. Updates always require your approval.
- When using portable mode, stop the terminal before changing versions. Launch the new copy using the same computer account.

## Troubleshooting

| Problem | What to try |
| --- | --- |
| The repository gives a 404 | Check the repository address and try the download link above. |
| Python is missing | Install Python 3.9 or newer using the links above. Close and reopen the launcher. |
| Mac says the launcher cannot run | Check that you downloaded the trusted repository. Open Terminal, type `cd ` with a space, drag the extracted folder into Terminal, press Return, then run `python3 manage.py`. Leave system protections enabled. |
| Windows closes the launcher or blocks it | Confirm the folder is extracted. In File Explorer, open the folder containing start.py, type `powershell` into the address bar and press Enter. Run `py -3 manage.py` or `python manage.py`. On a managed computer, ask IT about restrictions. |
| The browser didn't open | Reopen the desktop shortcut to authorise this browser. Opening index.html directly won't start all features. |
| Port 8513 is busy | Check for another running copy. Stop the previous launcher with Ctrl+C before starting again. |
| A workbook takes longer than the gap between starts | Move the second start later in My settings. Duration labels are estimates. |
| Progress looks empty | Check the browser profile and address first. Restore your personal backup if needed. |
| Ask Pip is unavailable | Check that Ollama is running and the named model finished downloading. The rest of the app works independently. |

This is an unofficial study aid. Check exam instructions and answers against the course portal. Ethics covers Weeks 1–11. Week 10 covers superintelligence and agents. Week 11 is a policy critique workshop. Both include original practice based on lecture topics. The recordings are private and are not distributed. Existing timetables keep saved dates. Use **Auto-schedule** under Untimetabled to preview free dates and apply them. This fills free slots for selected modules and updates daily XP estimates. Use **Timetable → Edit** to place new weeks listed as unscheduled, or preview **Rebalance**. Original university PDFs and recordings are excluded.

On macOS, Setup builds a standalone WebKit window with Pip in the Dock. Install the Apple Command Line Tools with `xcode-select --install` if Swift is unavailable and rerun Setup. Open the .app rather than the fallback .command browser launcher. Only Optional practice folds away in today’s agenda. Guide library has one expandable list per subject.
