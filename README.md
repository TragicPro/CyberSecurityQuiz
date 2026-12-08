# Cybersecurity Quiz (CSQ)

A free, browser-based learning tool for IT professionals, learners and enthusiasts. Practice cybersecurity, networking and incident management at your own pace.

**[Launch CSQ](https://tragicpro.github.io/CyberSecurityQuiz/)** · **Current release: 1.8.2**

## What you can learn

| Subject | Easy | Medium | Hard | Total |
| --- | ---: | ---: | ---: | ---: |
| Cybersecurity (including former Security+ bank) | 205 | 210 | 343 | 758 |
| Networking | 89 | 101 | 52 | 242 |
| Incident Management & ITSM | 100 | 100 | 100 | 300 |
| **Total** | **394** | **411** | **495** | **1,300** |

Easy emphasizes foundational knowledge; Medium emphasizes application; Hard aims at deeper analysis, evidence interpretation and competing solutions. All questions have answer explanations. CSQ is an independent learning resource, not an official certification preparation product or guarantee of examination readiness.

## How to use it

1. Choose a subject, difficulty, practice mode and session size (10, 20, 30 or 50).
2. Select Start Quiz.
3. Choose an answer and submit it. Review results and the answer log when finished.

- **Exam:** 30 seconds per question; feedback is shown in the answer log at the end.
- **Study:** no timer; immediate answer feedback and explanation.
- **Revision:** revisit questions most recently answered incorrectly at the selected subject and difficulty. A session may contain fewer questions than requested if fewer missed questions exist.
- **Question rotation:** previously unseen questions take priority, then less-practised questions. Normalized identical question text is deduplicated within each subject and difficulty. Repetition of related concepts remains possible and can be useful for reinforcing knowledge.
- **Progress:** browser-local history records attempts, most recent correctness, recent sessions and accuracy. No sign-up is required.

## Privacy and storage

CSQ is a static GitHub Pages application. It has no application account database, cloud sync or server-side progress collection. Quiz history is stored in browser localStorage under `quiz-learning-v2`. Clearing browser data, using a different browser/device or private browsing can remove or separate that history. Earlier v1 data is retained when migrated; the history for substantively rewritten question stems may not match the new stems.

The hosted page and question files are requested from GitHub Pages. The interface also loads Google Fonts and displays a Buy Me a Coffee button from an external provider; those providers may receive ordinary web-request information. Their privacy policies apply. Do not enter confidential or company-specific information into learning materials.

## Project structure

- `index.html`: category controls, learning interface and visible release history.
- `formating.css`: original visual styling and dark mode.
- `script.js`: question loading, selection, timing, scoring, revision and local progress.
- `questions/`: 28 JSON question files. The combined Cybersecurity subject loads both Cybersecurity and SecurityPlus source files to preserve the existing organization.
- `images/`: project artwork.

The application runs without a build step. For local development, serve the repository from an HTTP server (for example, `python -m http.server 8000`) and open the server in a browser. Opening the HTML directly as a file may prevent question loading because of browser fetch restrictions.

## Question quality and contribution

Use the existing JSON fields: question, options, answer, difficulty, category and explanation. Answers must exactly match one option; options should be distinct. Use two options for true/false or four for standard multiple choice. Keep incorrect options plausible, avoid answer-length giveaways and include explanations that teach the underlying concept. Review both exact duplicates and near-duplicates. Avoid adding personal, proprietary or sensitive information. The app is for learning and authorized defensive work.

Recommended references for further study and question review:

- [NIST Digital Identity Guidelines: Authentication and Authenticator Management](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [OWASP SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [ICO Personal Data Breaches Guide (UK GDPR)](https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/)
- [IETF RFC Editor](https://www.rfc-editor.org/)
- [MITRE ATT&CK](https://attack.mitre.org/)

These are useful references, not a claim that every question has been independently certified against them. Technical and regulatory guidance can change. Report inaccurate, ambiguous or repetitive questions with the category, difficulty and question text.

## Release history

See [CHANGELOG.md](CHANGELOG.md) or select **View Changelog** at the bottom of the application. The current release completes the planned explanation-coverage work; continued content refinement and browser acceptance testing remain valuable.

Created by TragicPro. Feedback is welcome through the GitHub repository.
