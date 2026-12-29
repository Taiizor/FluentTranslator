// Styles for the shadow root that holds everything the extension draws on a page
const CONTENT_STYLES = `
/* !important rules on :host win over any page rule that matches the host element */
:host {
    all: initial !important;
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    z-index: 2147483647 !important;
}

#fluent-translator-popup {
    position: absolute;
    z-index: 2;
    color: #000000;
    background-color: #ffffff;
    border-radius: 8px;
    box-shadow: 0 2px 20px rgba(0, 0, 0, 0.15);
    width: max-content;
    min-width: 280px;
    max-width: 400px;
    padding: 10px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    font-size: 14px;
    line-height: 1.5;
    border: 1px solid rgba(0, 0, 0, 0.1);
    backdrop-filter: blur(10px);
    user-select: none;
    transform-origin: center center;
    will-change: transform;
    animation: fluent-translator-popup-show 0.2s ease;
}

@keyframes fluent-translator-popup-show {
    from {
        opacity: 0;
        scale: 0.98;
    }
    to {
        opacity: 1;
        scale: 1;
    }
}

#fluent-translator-popup:active {
    cursor: grabbing !important;
}

.fluent-translator-translator-content {
    padding: 5px;
    position: relative;
    cursor: inherit;
}

.fluent-translator-close-btn {
    position: absolute !important;
    top: 4px;
    right: 4px;
    width: 28px !important;
    height: 28px !important;
    padding: 6px !important;
    z-index: 1;
}

.fluent-translator-close-btn svg {
    width: 16px !important;
    height: 16px !important;
}

.fluent-translator-translator-header, .fluent-translator-translator-result {
    position: relative;
    border-radius: 6px;
    margin: 4px 0;
    padding: 8px;
    background: rgba(0, 0, 0, 0.02);
}

.fluent-translator-source-text, .fluent-translator-translated-text {
    padding: 4px;
    padding-bottom: 35px;
    word-wrap: break-word;
    min-height: 20px;
}

.fluent-translator-source-text {
    color: #666;
    font-size: 12px;
}

.fluent-translator-translated-text {
    color: #000;
    font-weight: 500;
    font-size: 13px;
}

.fluent-translator-translator-divider {
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 2px 0;
    padding: 2px;
    color: #666;
    height: 20px;
}

.fluent-translator-translator-divider svg {
    opacity: 0.5;
    width: 14px;
    height: 14px;
    background: #fff;
    padding: 3px;
    border-radius: 50%;
    box-shadow: 0 2px 8px rgba(10, 10, 10, 0.05);
}

.fluent-translator-translator-actions {
    position: absolute;
    right: 8px;
    bottom: 8px;
    transform: translateY(0%);
    display: flex;
    gap: 4px;
    background: rgba(245, 245, 245, 0.95);
    padding: 2px;
    border-radius: 4px;
}

.fluent-translator-action-btn {
    box-sizing: content-box;
    width: 24px;
    height: 24px;
    padding: 5px;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: #666;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s ease;
    position: relative;
}

.fluent-translator-action-btn:hover {
    background-color: rgba(0, 0, 0, 0.06);
    color: #333;
}

.fluent-translator-action-btn svg {
    width: 14px;
    height: 14px;
    transition: transform 0.2s ease;
}

.fluent-translator-action-btn .fluent-translator-play-icon,
.fluent-translator-action-btn .fluent-translator-stop-icon,
.fluent-translator-action-btn .fluent-translator-copy-icon,
.fluent-translator-action-btn .fluent-translator-check-icon {
    position: absolute;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
}

.fluent-translator-action-btn .fluent-translator-stop-icon,
.fluent-translator-action-btn .fluent-translator-check-icon,
.fluent-translator-action-btn[aria-pressed="true"] .fluent-translator-play-icon,
.fluent-translator-action-btn.fluent-translator-copied .fluent-translator-copy-icon {
    display: none;
}

.fluent-translator-action-btn[aria-pressed="true"] .fluent-translator-stop-icon,
.fluent-translator-action-btn.fluent-translator-copied .fluent-translator-check-icon {
    display: block;
}

.fluent-translator-action-btn:focus-visible,
.fluent-translator-page-restore:focus-visible {
    outline: 2px solid #3b82f6;
    outline-offset: 1px;
}

.fluent-translator-action-btn .fluent-translator-check-icon {
    color: #4CAF50;
    transform: scale(0.8);
}

.fluent-translator-action-btn:hover svg {
    transform: scale(1.1);
}

#fluent-translator-selection-icon {
    position: absolute;
    z-index: 1;
    background-color: #ffffff;
    border-radius: 6px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;
    border: 1px solid rgba(0, 0, 0, 0.1);
    backdrop-filter: blur(10px);
    transform: translate(-50%, -150%);
    pointer-events: auto;
}

#fluent-translator-selection-icon:hover {
    background-color: rgba(255, 255, 255, 0.94);
}

.fluent-translator-translate-icon {
    background-image: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZlcnNpb249IjEuMSIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSI1MTIiIGhlaWdodD0iNTEyIiB4PSIwIiB5PSIwIiB2aWV3Qm94PSIwIDAgNjgyLjY2NyA2ODIuNjY3IiBzdHlsZT0iZW5hYmxlLWJhY2tncm91bmQ6bmV3IDAgMCA1MTIgNTEyIiB4bWw6c3BhY2U9InByZXNlcnZlIiBjbGFzcz0iIj48Zz48ZGVmcz48Y2xpcFBhdGggaWQ9ImIiIGNsaXBQYXRoVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNMCA1MTJoNTEyVjBIMFoiIGZpbGw9IiMwMDAwMDAiIG9wYWNpdHk9IjEiIGRhdGEtb3JpZ2luYWw9IiMwMDAwMDAiPjwvcGF0aD48L2NsaXBQYXRoPjxjbGlwUGF0aCBpZD0iYyIgY2xpcFBhdGhVbml0cz0idXNlclNwYWNlT25Vc2UiPjxwYXRoIGQ9Ik03Mi4wMDcgNDE2LjQxNkg0MzMuNDdWNDguMDhINzIuMDA3WiIgZmlsbD0iIzAwMDAwMCIgb3BhY2l0eT0iMSIgZGF0YS1vcmlnaW5hbD0iIzAwMDAwMCI+PC9wYXRoPjwvY2xpcFBhdGg+PGxpbmVhckdyYWRpZW50IGlkPSJhIiB4MT0iMCIgeDI9IjEiIHkxPSIwIiB5Mj0iMCIgZ3JhZGllbnRUcmFuc2Zvcm09InNjYWxlKDQ3NC4xMDU5NSAtNDc0LjEwNTk1KSByb3RhdGUoLTQ1IC0uMTI1IC0uNDE1KSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIHNwcmVhZE1ldGhvZD0icGFkIj48c3RvcCBvZmZzZXQ9IjAiIHN0eWxlPSJzdG9wLW9wYWNpdHk6MTtzdG9wLWNvbG9yOiNmZmRiZWQiIHN0b3AtY29sb3I9InN0b3Atb3BhY2l0eToxOyNmZmRiZWQiPjwvc3RvcD48c3RvcCBvZmZzZXQ9Ii4wNDkiIHN0eWxlPSJzdG9wLW9wYWNpdHk6MTtzdG9wLWNvbG9yOiNmZmRiZWQiIHN0b3AtY29sb3I9InN0b3Atb3BhY2l0eToxOyNmZmRiZWQiPjwvc3RvcD48c3RvcCBvZmZzZXQ9Ii45NzEiIHN0eWxlPSJzdG9wLW9wYWNpdHk6MTtzdG9wLWNvbG9yOiNkMmRlZmYiIHN0b3AtY29sb3I9InN0b3Atb3BhY2l0eToxOyNkMmRlZmYiPjwvc3RvcD48c3RvcCBvZmZzZXQ9Ii45OTkiIHN0eWxlPSJzdG9wLW9wYWNpdHk6MTtzdG9wLWNvbG9yOiNkMmRlZmYiIHN0b3AtY29sb3I9InN0b3Atb3BhY2l0eToxOyNkMmRlZmYiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEiIHN0eWxlPSJzdG9wLW9wYWNpdHk6MTtzdG9wLWNvbG9yOiNkMmRlZmYiIHN0b3AtY29sb3I9InN0b3Atb3BhY2l0eToxOyNkMmRlZmYiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cGF0aCBkPSJNMjU0LjcwNCA0NzAuMjI5Yy02MS4yMzgtMjUuOTk4LTEyMS4zNjYtNTEuOTk1LTE1Ny42MzMtMi4xMTlDMzkuNjMgNTMzLjA0Ny0uMDE0IDQyOS40NjYgMCAzMDUuMzU3LjAyNCA4OC4yMzQgMjU1LjQxMiA5NS43ODIgNDExLjk5NyAyNi44NTIgNDY2LjUwNCAyLjg1NyA1MTEuODc1IDQuNSA1MTIgNDcuMjk2di4zNTdjLS4wMzUgMTIuMzA1LTMuNzgxIDI3Ljk3OS0xMi4wOCA0Ny4zODUtMjMuNDIxIDU0Ljc3NC00Ni41ODQgNzUuODA0LTEyNC4xNDQgMTM1LjE5Ni01Mi45OTggNDAuNTg0LTI5LjQwMSA5Mi43MTgtOS40MDcgMTEyLjcxMSA1OC44NzYgNTguODc1IDgzLjk5NSA4Mi4wNjMgNTkuNDcgMTE5Ljk2NS0xOC4wMTMgMjcuODM3LTQxLjE1NSAzNy43NTQtNjcuMDIgMzcuNzU1LTMyLjA0NC4wMDEtNjguMjY5LTE1LjIxOC0xMDQuMTE1LTMwLjQzNiIgc3R5bGU9ImZpbGw6dXJsKCNhKTtzdHJva2U6bm9uZSIgdHJhbnNmb3JtPSJtYXRyaXgoMS4zMzMzMyAwIDAgLTEuMzMzMzMgMCA2ODIuNjY3KSIgZmlsbD0iIj48L3BhdGg+PGcgY2xpcC1wYXRoPSJ1cmwoI2IpIiB0cmFuc2Zvcm09Im1hdHJpeCgxLjMzMzMzIDAgMCAtMS4zMzMzMyAwIDY4Mi42NjcpIj48ZyBjbGlwLXBhdGg9InVybCgjYykiIG9wYWNpdHk9Ii4xIj48cGF0aCBkPSJNMCAwdjgwLjM0MUMzOC4yMDIgNjguMzkgNjguNDE3IDM4LjE5MiA4MC4zOTEgMFptLTc5LjUxNS0xNTEuMjI3Yy0zNS4yNjEgMTMuMjc0LTYyLjgzNCA0Mi4zNjUtNzQuMDIgNzguNTg1aDc0LjAyek0xMjMuODY1IDBoLTUuOTE3QzEwNC4xNjQgNTguMjE4IDU4LjIyOCAxMDQuMTM1IDAgMTE3Ljg5MXYxMi44NDhjMCA5LjQ0OC03LjY1OSAxNy4xMDctMTcuMTA3IDE3LjEwN2gtMTg2LjI3NGMtOS40NDggMC0xNy4xMDctNy42NTktMTcuMTA3LTE3LjEwN1YtNTUuNTM1YzAtOS40NDggNy42NTktMTcuMTA3IDE3LjEwNy0xNy4xMDdoMTIuMzIyYzEzLjEyNi01Ni4yNiA1Ni4yNjItMTAxLjExNCAxMTEuNTQ0LTExNi43MDJ2LTE0LjAzNmMwLTkuNDUgNy42Ni0xNy4xMSAxNy4xMS0xNy4xMWgxODYuMjdjOS40NSAwIDE3LjExIDcuNjYgMTcuMTEgMTcuMTF2MTg2LjI3YzAgOS40NS03LjY2IDE3LjExLTE3LjExIDE3LjExIiBzdHlsZT0iZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOm5vbnplcm87c3Ryb2tlOm5vbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI5Mi40OTUgMjY4LjU3KSIgZmlsbD0iIzI2MjZiYyIgZGF0YS1vcmlnaW5hbD0iIzI2MjZiYyI+PC9wYXRoPjxwYXRoIGQ9Im0wIDAgMzYuODI2LTIzLjc1NGMzLjMyOC0yLjE0NyA3LjcxMS4yNDIgNy43MTEgNC4yMDF2NDcuNTA5YzAgMy45NTktNC4zODMgNi4zNDgtNy43MTEgNC4yMDJMMCA4LjQwM0MtMy4wNTMgNi40MzQtMy4wNTMgMS45NjkgMCAwIiBzdHlsZT0iZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOm5vbnplcm87c3Ryb2tlOm5vbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDM4OC45MzMgMzgzLjQ1MikiIGZpbGw9IiMyNjI2YmMiIGRhdGEtb3JpZ2luYWw9IiMyNjI2YmMiPjwvcGF0aD48cGF0aCBkPSJtMCAwLTM2LjgyNiAyMy43NTRjLTMuMzI4IDIuMTQ3LTcuNzExLS4yNDItNy43MTEtNC4yMDF2LTQ3LjUwOWMwLTMuOTU5IDQuMzgzLTYuMzQ4IDcuNzExLTQuMjAyTDAtOC40MDNDMy4wNTMtNi40MzQgMy4wNTMtMS45NjkgMCAwIiBzdHlsZT0iZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOm5vbnplcm87c3Ryb2tlOm5vbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDExNi41NDMgODEuMDQ2KSIgZmlsbD0iIzI2MjZiYyIgZGF0YS1vcmlnaW5hbD0iIzI2MjZiYyI+PC9wYXRoPjwvZz48cGF0aCBkPSJNMCAwYy02Ny41MjcgMC0xMjIuNDY0LTU0LjkzOC0xMjIuNDY0LTEyMi40NjQgMC02Ny41MjcgNTQuOTM3LTEyMi40NjUgMTIyLjQ2NC0xMjIuNDY1czEyMi40NjQgNTQuOTM4IDEyMi40NjQgMTIyLjQ2NUMxMjIuNDY0LTU0LjkzOCA2Ny41MjcgMCAwIDBtMC0yODEuMTY3Yy04Ny41MDkgMC0xNTguNzAzIDcxLjE5NC0xNTguNzAzIDE1OC43MDNDLTE1OC43MDMtMzQuOTU2LTg3LjUwOSAzNi4yMzggMCAzNi4yMzhzMTU4LjcwMy03MS4xOTQgMTU4LjcwMy0xNTguNzAyYzAtODcuNTA5LTcxLjE5NC0xNTguNzAzLTE1OC43MDMtMTU4LjcwMyIgc3R5bGU9ImZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpub256ZXJvO3N0cm9rZTpub25lIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyNTYgMzc4LjQ2NCkiIGZpbGw9IiMwMWVjYTUiIGRhdGEtb3JpZ2luYWw9IiMwMWVjYTUiPjwvcGF0aD48cGF0aCBkPSJNMCAwaC0zNy42NDlhMTU4LjUyIDE1OC41MiAwIDAgMS00LjUzOS0zNy43MTFjMC0yMS4yNSA0LjItNDEuNTQgMTEuODEtNjAuMDdoNDAuMmMtMTAuMDQgMTcuNzYtMTUuNzcgMzguMjYtMTUuNzcgNjAuMDdDLTUuOTQ4LTI0LjU1Ny0zLjg1NS0xMS44ODUgMCAwIiBzdHlsZT0iZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOm5vbnplcm87c3Ryb2tlOm5vbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDEzOS40ODggMjkzLjcxKSIgZmlsbD0iIzAwZDg5MCIgZGF0YS1vcmlnaW5hbD0iIzAwZDg5MCI+PC9wYXRoPjxwYXRoIGQ9Ik0wIDBjNDkuMDc5LTE1Ljk3IDg0LjY1LTYyLjE1NSA4NC42NS0xMTYuNDkxIDAtNjcuNTI3LTU0LjkzOC0xMjIuNDY1LTEyMi40NjUtMTIyLjQ2NS00NS4xOTcgMC04NC43NTEgMjQuNjE1LTEwNS45NyA2MS4xNG0xMDUuOTcgMjIwLjAyN2MtODcuNTA5IDAtMTU4LjcwMi03MS4xOTMtMTU4LjcwMi0xNTguNzAyczcxLjE5My0xNTguNzAzIDE1OC43MDItMTU4LjcwM1MxMjAuODg4LTIwNCAxMjAuODg4LTExNi40OTEgNDkuNjk0IDQyLjIxMS0zNy44MTUgNDIuMjExeiIgc3R5bGU9InN0cm9rZS13aWR0aDoxMDtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI5My44MTUgMzcyLjQ5MSkiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzI2MjZiYyIgc3Ryb2tlLXdpZHRoPSIxMCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS1kYXNoYXJyYXk9Im5vbmUiIHN0cm9rZS1vcGFjaXR5PSIiIGRhdGEtb3JpZ2luYWw9IiMyNjI2YmMiPjwvcGF0aD48cGF0aCBkPSJNMCAwdi0xODYuMjdjMC05LjQ1LTcuNjYtMTcuMTEtMTcuMTEtMTcuMTFoLTE4Ni4yN2MtOS40NSAwLTE3LjExIDcuNjYtMTcuMTEgMTcuMTFWMGMwIDkuNDUgNy42NiAxNy4xMSAxNy4xMSAxNy4xMWgxODYuMjdDLTcuNjYgMTcuMTEgMCA5LjQ1IDAgMCIgc3R5bGU9ImZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpub256ZXJvO3N0cm9rZTpub25lIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSg0MzMuNDcgMjc1LjQ2KSIgZmlsbD0iI2ZmN2ViOCIgZGF0YS1vcmlnaW5hbD0iI2ZmN2ViOCI+PC9wYXRoPjxwYXRoIGQ9Ik0wIDBjMC01LjU2Mi00LjUwOS0xMC4wNzEtMTAuMDcxLTEwLjA3MS01LjU2MiAwLTEwLjA3MiA0LjUwOS0xMC4wNzIgMTAuMDcxIDAgNS41NjIgNC41MSAxMC4wNzEgMTAuMDcyIDEwLjA3MUMtNC41MDkgMTAuMDcxIDAgNS41NjIgMCAwIiBzdHlsZT0iZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOm5vbnplcm87c3Ryb2tlOm5vbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI1MS42OCAyNjEuODcxKSIgZmlsbD0iI2ZmYThjZiIgZGF0YS1vcmlnaW5hbD0iI2ZmYThjZiI+PC9wYXRoPjxwYXRoIGQ9Ik0wIDBjMC01LjU2Mi00LjUwOS0xMC4wNzEtMTAuMDcxLTEwLjA3MS01LjU2MiAwLTEwLjA3MSA0LjUwOS0xMC4wNzEgMTAuMDcxIDAgNS41NjIgNC41MDkgMTAuMDcxIDEwLjA3MSAxMC4wNzFDLTQuNTA5IDEwLjA3MSAwIDUuNTYyIDAgMCIgc3R5bGU9ImZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpub256ZXJvO3N0cm9rZTpub25lIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSg0MTQuOTEzIDI2MS44NzEpIiBmaWxsPSIjZmZhOGNmIiBkYXRhLW9yaWdpbmFsPSIjZmZhOGNmIj48L3BhdGg+PHBhdGggZD0iTTAgMHYtNzkuNTNjMC05LjQ1LTcuNjUtMTcuMTEtMTcuMS0xNy4xMWgtNjIuNDF2NzkuNTNDLTc5LjUxLTcuNjYtNzEuODUgMC02Mi40IDB6IiBzdHlsZT0iZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOm5vbnplcm87c3Ryb2tlOm5vbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI5Mi40OSAyOTIuNTcpIiBmaWxsPSIjZmY1YmE4IiBkYXRhLW9yaWdpbmFsPSIjZmY1YmE4Ij48L3BhdGg+PHBhdGggZD0iTTAgMGMwLTQwLjczLTMzLjAxOS03My43NDktNzMuNzQ5LTczLjc0OS00MC43MzEgMC03My43NDkgMzMuMDE5LTczLjc0OSA3My43NDlzMzMuMDE4IDczLjc0OSA3My43NDkgNzMuNzQ5Qy0zMy4wMTkgNzMuNzQ5IDAgNDAuNzMgMCAwIiBzdHlsZT0iZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOm5vbnplcm87c3Ryb2tlOm5vbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDM5OS45MTIgMTg2LjE3NSkiIGZpbGw9IiNmZmE4Y2YiIGRhdGEtb3JpZ2luYWw9IiNmZmE4Y2YiPjwvcGF0aD48cGF0aCBkPSJNMCAwdi0zOC43NmMwLTkuNDUtNy42NS0xNy4xMS0xNy4xLTE3LjExaC0yMi4zNEMtMzYuMjItMzEuNDYtMjEuMDUtMTAuODIgMCAwIiBzdHlsZT0iZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOm5vbnplcm87c3Ryb2tlOm5vbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI5Mi40OSAyNTEuOCkiIGZpbGw9IiNmZjdlYjgiIGRhdGEtb3JpZ2luYWw9IiNmZjdlYjgiPjwvcGF0aD48cGF0aCBkPSJNMCAwdi0xODYuMjc0YzAtOS40NDggNy42NTktMTcuMTA3IDE3LjEwNy0xNy4xMDdoMTg2LjI3NGM5LjQ0OCAwIDE3LjEwNyA3LjY1OSAxNy4xMDcgMTcuMTA3VjBjMCA5LjQ0OC03LjY1OSAxNy4xMDctMTcuMTA3IDE3LjEwN2gtOTMuNTA5IiBzdHlsZT0ic3Ryb2tlLXdpZHRoOjEwO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLW9wYWNpdHk6MSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjEyLjk4MiAyNzUuNDYyKSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMjYyNmJjIiBzdHJva2Utd2lkdGg9IjEwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCIgc3Ryb2tlLWRhc2hhcnJheT0ibm9uZSIgc3Ryb2tlLW9wYWNpdHk9IiIgZGF0YS1vcmlnaW5hbD0iIzI2MjZiYyI+PC9wYXRoPjxwYXRoIGQ9Ik0wIDBjLTE4LjgwNiA4LjU5My0zMy4zMiAxOC44MDItNDQuNTI0IDI5LjI4IDcuNzUgOS43ODkgMTMuMzczIDE5LjI4NSAxNy40MTMgMjcuNjIxIDYuOTQ3IDE0LjMzMiAxMC4yMzUgMjcuMDk1IDExLjc5MyAzNS44MDNoMTAuMjg2YzYuNjg3IDAgMTIuMTA3IDUuNDIxIDEyLjEwNyAxMi4xMDhzLTUuNDIgMTIuMTA3LTEyLjEwNyAxMi4xMDdoLTQ3LjQ5djcuODUxYzAgNi42ODctNS40MjEgMTIuMTA3LTEyLjEwNyAxMi4xMDctNi42ODcgMC0xMi4xMDgtNS40Mi0xMi4xMDgtMTIuMTA3di03Ljg1MWgtNDAuMTQxYy02LjY4NyAwLTEyLjEwNy01LjQyLTEyLjEwNy0xMi4xMDcgMC02LjY4NyA1LjQyLTEyLjEwOCAxMi4xMDctMTIuMTA4aDc2Ljg2MWMtMS41NDctNi44OTQtNC4zNDctMTYuMTIxLTkuNDA4LTI2LjMxMi0zLjI4MS02LjYwNS03LjEzMy0xMi44NjItMTEuNDk3LTE4Ljc5NC01LjY2NCA3LjYzNi05LjgzMSAxNC45OTItMTIuODc3IDIxLjUyNC0yLjgyNiA2LjA2LTEwLjAzMSA4LjY4MS0xNi4wOSA1Ljg1Ny02LjA2LTIuODI2LTguNjgyLTEwLjAzLTUuODU2LTE2LjA5IDQuMTctOC45NDIgMTAuMDg1LTE5LjE3OCAxOC40MTYtMjkuNjkxQy04OS42MjYgMTcuNzIyLTEwNC41MDMgNy45NTMtMTIxLjkxIDBjLTYuMDgxLTIuNzc5LTguNzU5LTkuOTYzLTUuOTgtMTYuMDQ1IDIuMDM0LTQuNDUxIDYuNDI2LTcuMDc4IDExLjAyLTcuMDc4IDEuNjgyIDAgMy4zOTMuMzUzIDUuMDI0IDEuMDk4IDIxLjM4MiA5Ljc3IDM3Ljk5MyAyMS40NyA1MC44ODkgMzMuNTA4Qy00OC4wMzMtLjU4MS0zMS40MjQtMTIuMjY1LTEwLjA2NC0yMi4wMjVhMTIuMDY2IDEyLjA2NiAwIDAgMSA1LjAyNC0xLjA5OGM0LjU5NCAwIDguOTg2IDIuNjI4IDExLjAyIDcuMDc4QzguNzU5LTkuOTYzIDYuMDgxLTIuNzc5IDAgMCIgc3R5bGU9ImZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpub256ZXJvO3N0cm9rZTpub25lIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzODcuMTE4IDEyOS4yOTgpIiBmaWxsPSIjZmZmZmZmIiBkYXRhLW9yaWdpbmFsPSIjZmZmZmZmIj48L3BhdGg+PHBhdGggZD0iTTAgMGgtMTg2LjI3NGMtOS40NDggMC0xNy4xMDcgNy42NTktMTcuMTA3IDE3LjEwN3YxODYuMjc0YzAgOS40NDggNy42NTkgMTcuMTA3IDE3LjEwNyAxNy4xMDdIMGM5LjQ0OCAwIDE3LjEwNy03LjY1OSAxNy4xMDctMTcuMTA3VjE3LjEwN0MxNy4xMDcgNy42NTkgOS40NDggMCAwIDAiIHN0eWxlPSJmaWxsLW9wYWNpdHk6MTtmaWxsLXJ1bGU6bm9uemVybztzdHJva2U6bm9uZSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjc1LjM4OCAyMTkuOTI4KSIgZmlsbD0iIzY1ODNmZSIgZGF0YS1vcmlnaW5hbD0iIzY1ODNmZSI+PC9wYXRoPjxwYXRoIGQ9Ik0wIDBjMC00MC43My0zMy4wMTktNzMuNzQ5LTczLjc0OS03My43NDktNDAuNzMxIDAtNzMuNzQ5IDMzLjAxOS03My43NDkgNzMuNzQ5czMzLjAxOCA3My43NDkgNzMuNzQ5IDczLjc0OUMtMzMuMDE5IDczLjc0OSAwIDQwLjczIDAgMCIgc3R5bGU9ImZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpub256ZXJvO3N0cm9rZTpub25lIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyNTYgMzMwLjE3MikiIGZpbGw9IiM4Mzk5ZmUiIGRhdGEtb3JpZ2luYWw9IiM4Mzk5ZmUiPjwvcGF0aD48cGF0aCBkPSJtMCAwIDIwLjcyOCA1MS4yMjNMNDEuNDU2IDBabTg2LjkxMS00Ny4xMjFMMzIuMDY2IDg4LjQxNWExMi4yMyAxMi4yMyAwIDAgMS0yMi42NzUgMEwtNDUuNDU2LTQ3LjEyMWMtMi41MzQtNi4yNjEuNDg4LTEzLjM5MSA2Ljc1LTE1LjkyNSA2LjI1Ny0yLjUzNCAxMy4zOS40ODkgMTUuOTI1IDYuNzVsMTIuODgzIDMxLjgzNWg2MS4yNTJsMTIuODgzLTMxLjgzNWMxLjkyNi00Ljc1OSA2LjUwNS03LjY0NiAxMS4zNDItNy42NDYgMS41MjcgMCAzLjA4MS4yODggNC41ODMuODk2IDYuMjYyIDIuNTM0IDkuMjgzIDkuNjYzIDYuNzQ5IDE1LjkyNSIgc3R5bGU9ImZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpub256ZXJvO3N0cm9rZTpub25lIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxNjEuNTIzIDMxNC4xMTMpIiBmaWxsPSIjZmZmZmZmIiBkYXRhLW9yaWdpbmFsPSIjZmZmZmZmIj48L3BhdGg+PHBhdGggZD0iTTAgMGgtMTg2LjI3NGMtOS40NDggMC0xNy4xMDcgNy42NTktMTcuMTA3IDE3LjEwN3YxODYuMjc0YzAgOS40NDggNy42NTkgMTcuMTA3IDE3LjEwNyAxNy4xMDdIMGM5LjQ0OCAwIDE3LjEwNy03LjY1OSAxNy4xMDctMTcuMTA3VjE3LjEwN0MxNy4xMDcgNy42NTkgOS40NDggMCAwIDBaIiBzdHlsZT0ic3Ryb2tlLXdpZHRoOjEwO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLW9wYWNpdHk6MSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjc1LjM4OCAyMTkuOTI4KSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMjYyNmJjIiBzdHJva2Utd2lkdGg9IjEwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCIgc3Ryb2tlLWRhc2hhcnJheT0ibm9uZSIgc3Ryb2tlLW9wYWNpdHk9IiIgZGF0YS1vcmlnaW5hbD0iIzI2MjZiYyI+PC9wYXRoPjxwYXRoIGQ9Im0wIDAgMzYuODI2LTIzLjc1NGMzLjMyOC0yLjE0NyA3LjcxMS4yNDIgNy43MTEgNC4yMDF2NDcuNTA5YzAgMy45NTktNC4zODMgNi4zNDgtNy43MTEgNC4yMDJMMCA4LjQwM0MtMy4wNTMgNi40MzQtMy4wNTMgMS45NjkgMCAwIiBzdHlsZT0iZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOm5vbnplcm87c3Ryb2tlOm5vbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDM4OC45MzMgNDA3LjQ1MikiIGZpbGw9IiNmZjdlYjgiIGRhdGEtb3JpZ2luYWw9IiNmZjdlYjgiPjwvcGF0aD48cGF0aCBkPSJtMCAwIDM2LjgyNi0yMy43NTRjMy4zMjgtMi4xNDcgNy43MTEuMjQyIDcuNzExIDQuMjAxdjQ3LjUwOWMwIDMuOTU5LTQuMzgzIDYuMzQ4LTcuNzExIDQuMjAyTDAgOC40MDNDLTMuMDUzIDYuNDM0LTMuMDUzIDEuOTY5IDAgMFoiIHN0eWxlPSJzdHJva2Utd2lkdGg6MTA7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzODguOTMzIDQwNy40NTIpIiBmaWxsPSJub25lIiBzdHJva2U9IiMyNjI2YmMiIHN0cm9rZS13aWR0aD0iMTAiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2UtZGFzaGFycmF5PSJub25lIiBzdHJva2Utb3BhY2l0eT0iIiBkYXRhLW9yaWdpbmFsPSIjMjYyNmJjIj48L3BhdGg+PHBhdGggZD0ibTAgMC0zNi44MjYgMjMuNzU0Yy0zLjMyOCAyLjE0Ny03LjcxMS0uMjQyLTcuNzExLTQuMjAxdi00Ny41MDljMC0zLjk1OSA0LjM4My02LjM0OCA3LjcxMS00LjIwMkwwLTguNDAzQzMuMDUzLTYuNDM0IDMuMDUzLTEuOTY5IDAgMCIgc3R5bGU9ImZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpub256ZXJvO3N0cm9rZTpub25lIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxMTYuNTQzIDEwNS4wNDYpIiBmaWxsPSIjZmY3ZWI4IiBkYXRhLW9yaWdpbmFsPSIjZmY3ZWI4Ij48L3BhdGg+PHBhdGggZD0ibTAgMC0zNi44MjYgMjMuNzU0Yy0zLjMyOCAyLjE0Ny03LjcxMS0uMjQyLTcuNzExLTQuMjAxdi00Ny41MDljMC0zLjk1OSA0LjM4My02LjM0OCA3LjcxMS00LjIwMkwwLTguNDAzQzMuMDUzLTYuNDM0IDMuMDUzLTEuOTY5IDAgMFoiIHN0eWxlPSJzdHJva2Utd2lkdGg6MTA7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxMTYuNTQzIDEwNS4wNDYpIiBmaWxsPSJub25lIiBzdHJva2U9IiMyNjI2YmMiIHN0cm9rZS13aWR0aD0iMTAiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2UtZGFzaGFycmF5PSJub25lIiBzdHJva2Utb3BhY2l0eT0iIiBkYXRhLW9yaWdpbmFsPSIjMjYyNmJjIj48L3BhdGg+PHBhdGggZD0iTTAgMGMwLTUuNTYyLTQuNTA5LTEwLjA3MS0xMC4wNzEtMTAuMDcxLTUuNTYyIDAtMTAuMDcyIDQuNTA5LTEwLjA3MiAxMC4wNzEgMCA1LjU2MiA0LjUxIDEwLjA3MSAxMC4wNzIgMTAuMDcxQy00LjUwOSAxMC4wNzEgMCA1LjU2MiAwIDAiIHN0eWxlPSJmaWxsLW9wYWNpdHk6MTtmaWxsLXJ1bGU6bm9uemVybztzdHJva2U6bm9uZSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTEwLjcwNiA0MTAuMTcpIiBmaWxsPSIjODM5OWZlIiBkYXRhLW9yaWdpbmFsPSIjODM5OWZlIj48L3BhdGg+PHBhdGggZD0iTTAgMGMwLTUuNTYyLTQuNTA5LTEwLjA3MS0xMC4wNzEtMTAuMDcxLTUuNTYyIDAtMTAuMDcxIDQuNTA5LTEwLjA3MSAxMC4wNzEgMCA1LjU2MiA0LjUwOSAxMC4wNzEgMTAuMDcxIDEwLjA3MUMtNC41MDkgMTAuMDcxIDAgNS41NjIgMCAwIiBzdHlsZT0iZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOm5vbnplcm87c3Ryb2tlOm5vbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI3My45MzkgNDEwLjE3KSIgZmlsbD0iIzgzOTlmZSIgZGF0YS1vcmlnaW5hbD0iIzgzOTlmZSI+PC9wYXRoPjxwYXRoIGQ9Im0wIDAgMi41OTctNy45OTJIMTFsLTYuNzk4LTQuOTM5IDIuNTk2LTcuOTkyTDAtMTUuOTg0bC02Ljc5OC00LjkzOSAyLjU5NiA3Ljk5MkwtMTEtNy45OTJoOC40MDN6IiBzdHlsZT0ic3Ryb2tlLXdpZHRoOjEwO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLW9wYWNpdHk6MSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMzMyLjcyOCA0NjYuMykiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmN2ViOCIgc3Ryb2tlLXdpZHRoPSIxMCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS1kYXNoYXJyYXk9Im5vbmUiIHN0cm9rZS1vcGFjaXR5PSIiIGRhdGEtb3JpZ2luYWw9IiNmZjdlYjgiPjwvcGF0aD48cGF0aCBkPSJtMCAwIDIuNTk3LTcuOTkySDExbC02Ljc5OC00LjkzOSAyLjU5Ni03Ljk5MkwwLTE1Ljk4NGwtNi43OTgtNC45MzkgMi41OTYgNy45OTJMLTExLTcuOTkyaDguNDAzeiIgc3R5bGU9InN0cm9rZS13aWR0aDoxMDtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQ3NS4yMTggMzkwLjEyMykiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzAxZWNhNSIgc3Ryb2tlLXdpZHRoPSIxMCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS1kYXNoYXJyYXk9Im5vbmUiIHN0cm9rZS1vcGFjaXR5PSIiIGRhdGEtb3JpZ2luYWw9IiMwMWVjYTUiPjwvcGF0aD48cGF0aCBkPSJtMCAwIDIuNTk3LTcuOTkySDExbC02Ljc5OC00LjkzOSAyLjU5Ni03Ljk5MkwwLTE1Ljk4NGwtNi43OTgtNC45MzkgMi41OTYgNy45OTJMLTExLTcuOTkyaDguNDAzeiIgc3R5bGU9InN0cm9rZS13aWR0aDoxMDtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDE1NC4yMDIgNzUuMDAyKSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDFlY2E1IiBzdHJva2Utd2lkdGg9IjEwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCIgc3Ryb2tlLWRhc2hhcnJheT0ibm9uZSIgc3Ryb2tlLW9wYWNpdHk9IiIgZGF0YS1vcmlnaW5hbD0iIzAxZWNhNSI+PC9wYXRoPjxwYXRoIGQ9Im0wIDAtMTAuNSAxMC41TDAgMjFsMTAuNS0xMC41WiIgc3R5bGU9InN0cm9rZS13aWR0aDoxMDtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQ1Ni4yNjUgMzA5LjE3MikiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzgzOTlmZSIgc3Ryb2tlLXdpZHRoPSIxMCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS1kYXNoYXJyYXk9Im5vbmUiIHN0cm9rZS1vcGFjaXR5PSIiIGRhdGEtb3JpZ2luYWw9IiM4Mzk5ZmUiPjwvcGF0aD48cGF0aCBkPSJtMCAwLTEwLjUgMTAuNUwwIDIxbDEwLjUtMTAuNVoiIHN0eWxlPSJzdHJva2Utd2lkdGg6MTA7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSg1NC42NDcgMTcxLjgyNSkiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmN2ViOCIgc3Ryb2tlLXdpZHRoPSIxMCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS1kYXNoYXJyYXk9Im5vbmUiIHN0cm9rZS1vcGFjaXR5PSIiIGRhdGEtb3JpZ2luYWw9IiNmZjdlYjgiPjwvcGF0aD48L2c+PC9nPjwvc3ZnPg==');
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
    width: 20px;
    height: 20px;
    display: block;
    filter: grayscale(100%);
    opacity: 0.8;
    transition: all 0.2s ease;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
}

#fluent-translator-selection-icon:hover .fluent-translator-translate-icon {
    filter: grayscale(0%);
    opacity: 1;
}

.fluent-translator-source-lang {
    margin-right: 8px;
}

.fluent-translator-target-lang {
    margin-left: 8px;
}

/* Page translation bar */
#fluent-translator-page-bar {
    position: fixed;
    top: 16px;
    right: 16px;
    z-index: 3;
    display: flex;
    align-items: center;
    gap: 8px;
    max-width: calc(100vw - 32px);
    box-sizing: border-box;
    padding: 6px 6px 6px 14px;
    background-color: #ffffff;
    color: #333;
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 8px;
    box-shadow: 0 2px 20px rgba(0, 0, 0, 0.15);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    font-size: 13px;
    line-height: 1.5;
}

.fluent-translator-page-restore {
    padding: 5px 10px;
    border: none;
    border-radius: 6px;
    background: #3b82f6;
    color: #ffffff;
    font: inherit;
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
}

.fluent-translator-page-restore:hover {
    background: #2563eb;
}

/* Shown and hidden from content.js */
#fluent-translator-popup[hidden],
#fluent-translator-selection-icon[hidden],
#fluent-translator-page-bar[hidden],
.fluent-translator-page-restore[hidden] {
    display: none;
}

/* Dark Theme */
:host([data-theme="dark"]) #fluent-translator-page-bar {
    background-color: #202124;
    color: #e8eaed;
    border-color: rgba(255, 255, 255, 0.1);
}

:host([data-theme="dark"]) #fluent-translator-popup {
    background-color: rgba(32, 33, 36, 0.95);
    color: #ffffff;
}

:host([data-theme="dark"]) .fluent-translator-translator-header,
:host([data-theme="dark"]) .fluent-translator-translator-result {
    background: rgba(255, 255, 255, 0.05);
}

:host([data-theme="dark"]) .fluent-translator-source-text {
    color: #bbb;
}

:host([data-theme="dark"]) .fluent-translator-translated-text {
    color: #fff;
}

:host([data-theme="dark"]) .fluent-translator-action-btn {
    color: #bbb;
}

:host([data-theme="dark"]) .fluent-translator-action-btn:hover {
    background-color: rgba(255, 255, 255, 0.1);
    color: #fff;
}

:host([data-theme="dark"]) #fluent-translator-selection-icon {
    background-color: rgba(32, 33, 36, 0.95);
    border-color: rgba(255, 255, 255, 0.1);
}

:host([data-theme="dark"]) #fluent-translator-selection-icon:hover {
    background-color: rgba(0, 0, 0, 0.06);
}

:host([data-theme="dark"]) .fluent-translator-translator-actions {
    background: rgba(32, 33, 36, 0.9);
}

:host([data-theme="dark"]) .fluent-translator-translator-divider {
    color: #bbb;
}

:host([data-theme="dark"]) .fluent-translator-translator-divider svg {
    background: #202124;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}
`;
