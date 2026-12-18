function clickEvent(){
    //　設定要素の取り込み
    const message = document.getElementById("message").value;
    const textColor = document.getElementById("textColor").value;
    const bgColor = document.getElementById("bgColor").value;
    const mode = document.querySelector('input[name="mode"]:checked').value;

    //　画面に反映
    const display = document.getElementById("display");

    display.textContent = message;
    display.style.color = textColor;
    signage.style.backgroundColor = bgColor;

    //　画面切り替え
    editor.hidden = true;
    signage.hidden = false;

    //　文字サイズ調整
    adjustFontSize(mode);

    //　アニメーション
    if (mode === "scroll") {
        adjustSpeed();
        display.classList.add("scrolling");
    } else {
        display.classList.remove("scrolling");
    }

    // 時刻表示
    if (clockMode) {
    display.textContent = getTime();

    timerId = setInterval(() => {
        display.textContent = getTime();
    }, 1000);
}
}

function adjustFontSize(mode) {
    const display = document.getElementById("display");

    let size = signage.clientHeight;
    display.style.fontSize = size + "px";
    
    if (mode === "scroll") {
        return;
    }

    while (display.scrollWidth > signage.clientWidth * 0.95 && size > 1) {
        size--;
        display.style.fontSize = size + "px";
    }
}

function adjustSpeed() {
    const display = document.getElementById("display");
    const distance = signage.clientWidth + display.scrollWidth;
    const speed = Number(document.getElementById("scrollSpeed").value);
    const duration = distance / speed;

    display.style.animationDuration = duration + "s";
}

function getTime() {
    return new Date().toLocaleTimeString("ja-JP", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}



const editor = document.getElementById("editor");
const signage = document.getElementById("signage");
const back = document.getElementById("back");


document.getElementById("start").addEventListener("click", clickEvent);

// 画面タップでボタンを表示
signage.addEventListener("click", () => {
    back.hidden = false;
});

// 編集画面に戻る
back.addEventListener("click", (event) => {
    event.stopPropagation();
    signage.hidden = true;
    editor.hidden = false;
    back.hidden = true;

    clearInterval(timerId);
    timerId = null;
});

let clockMode = false;
let timerId = null;

document.getElementById("clock").addEventListener("click", () => {
    clockMode = true;
    document.getElementById("message").value = getTime();
});

document.getElementById("message").addEventListener("input", () => {
    clockMode = false;
});

window.addEventListener("resize", () => {
    if (!signage.hidden) {
        const mode = document.querySelector(
            'input[name="mode"]:checked'
        ).value;

        adjustFontSize(mode);

         if (mode === "scroll") {
            adjustSpeed();
        }
    }
});

function updateScrollSpeedAvailability() {
  const mode = document.querySelector('input[name="mode"]:checked');
  document.getElementById("scrollSpeed").disabled = mode.value !== "scroll";
}

document.querySelectorAll('input[name="mode"]').forEach((radio) => {
  radio.addEventListener("change", updateScrollSpeedAvailability);
});

updateScrollSpeedAvailability();


document.getElementById("saveFavorite").addEventListener("click", () => {
    const favorite = {
        clockMode: clockMode,
        message: document.getElementById("message").value,
        textColor: document.getElementById("textColor").value,
        bgColor: document.getElementById("bgColor").value,
        mode: document.querySelector('input[name="mode"]:checked').value,
        speed: document.getElementById("scrollSpeed").value
    };

    localStorage.setItem("simpleSignage.favorite", JSON.stringify(favorite));

    alert("お気に入りに登録しました。");
});

document.getElementById("loadFavorite").addEventListener("click", () => {
    const saved = localStorage.getItem("simpleSignage.favorite");
    if (saved === null) {
        alert("まだお気に入りが登録されていません。");
        return;
    }

    const favorite = JSON.parse(saved);
    clockMode = favorite.clockMode === true;
    document.getElementById("message").value = clockMode ? getTime() : favorite.message;
    document.getElementById("textColor").value = favorite.textColor;
    document.getElementById("bgColor").value = favorite.bgColor;
    const mode = favorite.mode === "scroll" ? "scroll" : "fixed";
    document.querySelector(`input[name="mode"][value="${mode}"]`).checked = true;
    document.getElementById("scrollSpeed").value = favorite.speed ?? "500";
    updateScrollSpeedAvailability();
});

if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js");
}