const inputText = document.getElementById('inputText');
const outputText = document.getElementById('outputText');
const charCount = document.getElementById('charCount');
const wordCount = document.getElementById('wordCount');
const lineCount = document.getElementById('lineCount');
const findText = document.getElementById('findText');
const replaceText = document.getElementById('replaceText');

// Sayfa ilk açıldığında hafızada kayıtlı bir metin varsa geri yükle
window.addEventListener('DOMContentLoaded', () => {
    const savedText = localStorage.getItem('devcraft_input');
    if (savedText) {
        inputText.value = savedText;
        updateStats();
    }
});

function setOutput(content) {
    outputText.textContent = content;
    if (window.hljs) {
        hljs.highlightElement(outputText);
    }
}

function updateStats() {
    const text = inputText.value;
    
    // Metin değiştikçe otomatik olarak tarayıcı hafızasına kaydet
    localStorage.setItem('devcraft_input', text);

    charCount.textContent = `Karakter: ${text.length}`;
    
    const words = text.trim() === '' ? [] : text.trim().split(/\s+/);
    wordCount.textContent = `Kelime: ${words.length}`;
    
    const lines = text === '' ? 0 : text.split('\n').length;
    lineCount.textContent = `Satır: ${lines}`;
}

function runJavaScript() {
    const code = inputText.value;
    if (!code.trim()) {
        alert('Lütfen çalıştırılacak bir JavaScript kodu girin!');
        return;
    }

    let consoleOutput = [];
    const originalConsoleLog = console.log;
    console.log = function(...args) {
        consoleOutput.push(args.map(arg => typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)).join(' '));
        originalConsoleLog.apply(console, args);
    };

    try {
        const result = new Function(code)();
        
        let finalOutput = consoleOutput.join('\n');
        if (result !== undefined && finalOutput === '') {
            finalOutput = String(result);
        } else if (result !== undefined) {
            finalOutput += '\n\nDeğer: ' + String(result);
        }
        
        setOutput(finalOutput || 'Kod başarıyla çalıştırıldı (Çıktı üretmedi).');
    } catch (error) {
        setOutput('Hata:\n' + error.message);
    } finally {
        console.log = originalConsoleLog;
    }
}

function findAndReplace() {
    const target = findText.value;
    const replacement = replaceText.value;
    if (!target) {
        alert('Lütfen aranacak metni girin!');
        return;
    }

    const regex = new RegExp(target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    inputText.value = inputText.value.replace(regex, replacement);
    updateStats();
}

function cleanSpaces() {
    inputText.value = inputText.value.replace(/[ \t]+/g, ' ').replace(/\n\s*\n/g, '\n').trim();
    updateStats();
}

function removeLineBreaks() {
    inputText.value = inputText.value.split('\n').map(line => line.trim()).filter(Boolean).join(' ');
    updateStats();
}

function convertToUpperCase() {
    inputText.value = inputText.value.toLocaleUpperCase('tr-TR');
    updateStats();
}

function convertToLowerCase() {
    inputText.value = inputText.value.toLocaleLowerCase('tr-TR');
    updateStats();
}

function toCamelCase() {
    const text = inputText.value.trim();
    const camel = text.replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
                      .replace(/^(.)/, c => c.toLowerCase());
    setOutput(camel);
}

function toSnakeCase() {
    const text = inputText.value.trim();
    const snake = text.replace(/\s+/g, '_')
                      .replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)
                      .replace(/^_/, '');
    setOutput(snake);
}

function base64Encode() {
    try {
        const encoded = btoa(encodeURIComponent(inputText.value).replace(/%([0-9A-F]{2})/g, (match, p1) => String.fromCharCode('0x' + p1)));
        setOutput(encoded);
    } catch (e) {
        setOutput('Hata: Base64 kodlanamadı.');
    }
}

function base64Decode() {
    try {
        const decoded = decodeURIComponent(Array.prototype.map.call(atob(inputText.value), c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
        setOutput(decoded);
    } catch (e) {
        setOutput('Hata: Geçersiz Base64 formatı.');
    }
}

function formatJSON() {
    try {
        const parsed = JSON.parse(inputText.value);
        setOutput(JSON.stringify(parsed, null, 4));
    } catch (e) {
        setOutput('Geçersiz JSON formatı: ' + e.message);
    }
}

function urlEncode() {
    setOutput(encodeURIComponent(inputText.value));
}

function urlDecode() {
    try {
        setOutput(decodeURIComponent(inputText.value));
    } catch (e) {
        setOutput('Hata: Geçersiz URL formatı.');
    }
}

function clearAll() {
    inputText.value = '';
    localStorage.removeItem('devcraft_input'); // Hafızadan da sil
    outputText.textContent = 'Sonuç veya kod çıktısı burada görünecek...';
    findText.value = '';
    replaceText.value = '';
    updateStats();
}

function copyResult() {
    const textToCopy = outputText.textContent;
    if (!textToCopy || textToCopy === 'Sonuç veya kod çıktısı burada görünecek...') {
        alert('Kopyalanacak sonuç bulunamadı!');
        return;
    }
    navigator.clipboard.writeText(textToCopy).then(() => {
        alert('Sonuç panoya kopyalandı!');
    });
}

function downloadFile() {
    const textToDownload = outputText.textContent;
    if (!textToDownload || textToDownload === 'Sonuç veya kod çıktısı burada görünecek...') {
        alert('İndirilecek sonuç bulunamadı!');
        return;
    }
    const blob = new Blob([textToDownload], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'devcraft-sonuc.txt';
    a.click();
    URL.revokeObjectURL(url);
}

function toggleTheme() {
    const body = document.body;
    const themeBtn = document.querySelector('.theme-toggle');
    const highlightTheme = document.getElementById('highlight-theme');

    body.classList.toggle('light-mode');

    if (body.classList.contains('light-mode')) {
        theme_icon = '☀️';
        themeBtn.textContent = '☀️';
        highlightTheme.href = 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/atom-one-light.min.css';
    } else {
        themeBtn.textContent = '🌙';
        highlightTheme.href = 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/atom-one-dark.min.css';
    }
}