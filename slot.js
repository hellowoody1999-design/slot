class SlotMachine {
    constructor() {
        this.balance = 1000;
        this.currentBet = 10;
        this.isSpinning = false;
        this.symbols = ['🍒', '🍊', '🍇', '💎', '7️⃣'];
        this.payouts = {
            '7️⃣7️⃣7️⃣': 100,
            '💎💎💎': 50,
            '🍇🍇🍇': 25,
            '🍊🍊🍊': 15,
            '🍒🍒🍒': 10
        };
        
        this.initializeElements();
        this.bindEvents();
        this.updateDisplay();
    }

    initializeElements() {
        this.balanceElement = document.getElementById('balance');
        this.currentBetElement = document.getElementById('current-bet');
        this.spinButton = document.getElementById('spin-btn');
        this.reels = [
            document.getElementById('reel1'),
            document.getElementById('reel2'),
            document.getElementById('reel3')
        ];
        this.winAmountElement = document.getElementById('win-amount');
        this.winMessageElement = document.getElementById('win-message');
        this.betButtons = document.querySelectorAll('.bet-btn');
    }

    bindEvents() {
        this.spinButton.addEventListener('click', () => this.spin());
        
        this.betButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const bet = parseInt(e.target.dataset.bet);
                this.setBet(bet);
            });
        });

        // Добавляем звуковые эффекты
        this.addSoundEffects();
    }

    addSoundEffects() {
        // Создаем аудио элементы для звуковых эффектов
        this.spinSound = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
        this.winSound = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
        this.loseSound = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
    }

    setBet(bet) {
        if (this.isSpinning) return;
        
        this.currentBet = bet;
        this.updateBetDisplay();
    }

    updateBetDisplay() {
        this.currentBetElement.textContent = this.currentBet;
        
        // Обновляем активную кнопку ставки
        this.betButtons.forEach(btn => {
            btn.classList.remove('active');
            if (parseInt(btn.dataset.bet) === this.currentBet) {
                btn.classList.add('active');
            }
        });
    }

    spin() {
        if (this.isSpinning || this.balance < this.currentBet) {
            this.showMessage('Недостаточно средств!', 'error');
            return;
        }

        this.isSpinning = true;
        this.balance -= this.currentBet;
        this.updateDisplay();
        this.spinButton.disabled = true;
        this.spinButton.textContent = 'КРУТИТСЯ...';

        // Скрываем предыдущий выигрыш
        this.hideWinDisplay();

        // Запускаем анимацию вращения
        this.startSpinning();

        // Генерируем результат
        const result = this.generateResult();
        
        // Останавливаем барабаны с задержкой
        setTimeout(() => this.stopSpinning(result), 2000);
    }

    startSpinning() {
        this.reels.forEach((reel, index) => {
            reel.classList.add('spinning');
            // Разная скорость для каждого барабана
            reel.style.animationDuration = `${0.5 + index * 0.2}s`;
        });
    }

    stopSpinning(result) {
        this.reels.forEach((reel, index) => {
            reel.classList.remove('spinning');
            this.setReelResult(reel, result[index]);
        });

        // Проверяем выигрыш
        setTimeout(() => {
            this.checkWin(result);
            this.isSpinning = false;
            this.spinButton.disabled = false;
            this.spinButton.innerHTML = '<span class="spin-text">КРУТИТЬ</span><div class="spin-arrow">↓</div>';
        }, 500);
    }

    setReelResult(reel, symbol) {
        const symbols = reel.querySelectorAll('.symbol');
        const symbolIndex = this.symbols.indexOf(symbol);
        
        // Устанавливаем позицию так, чтобы нужный символ был в центре
        const centerIndex = 4; // Центральная позиция
        const targetIndex = (centerIndex + symbolIndex) % symbols.length;
        
        symbols.forEach((sym, index) => {
            if (index === targetIndex) {
                sym.style.transform = 'translateY(0)';
            } else {
                sym.style.transform = `translateY(${(index - targetIndex) * 160}px)`;
            }
        });
    }

    generateResult() {
        const result = [];
        for (let i = 0; i < 3; i++) {
            const randomIndex = Math.floor(Math.random() * this.symbols.length);
            result.push(this.symbols[randomIndex]);
        }
        return result;
    }

    checkWin(result) {
        const combination = result.join('');
        const payout = this.payouts[combination];
        
        if (payout) {
            const winAmount = this.currentBet * payout;
            this.balance += winAmount;
            this.showWin(winAmount, combination);
            this.playWinAnimation(result);
        } else {
            this.showMessage('Попробуйте еще раз!', 'lose');
        }
        
        this.updateDisplay();
    }

    showWin(amount, combination) {
        this.winAmountElement.textContent = `+${amount}`;
        this.winMessageElement.textContent = `Выигрыш! ${combination}`;
        
        const winDisplay = document.getElementById('win-display');
        winDisplay.style.display = 'flex';
        
        // Анимация появления выигрыша
        setTimeout(() => {
            winDisplay.style.opacity = '1';
            winDisplay.style.transform = 'scale(1)';
        }, 100);
    }

    hideWinDisplay() {
        const winDisplay = document.getElementById('win-display');
        winDisplay.style.opacity = '0';
        winDisplay.style.transform = 'scale(0.8)';
        setTimeout(() => {
            winDisplay.style.display = 'none';
        }, 300);
    }

    playWinAnimation(result) {
        // Подсвечиваем выигрышные символы
        this.reels.forEach((reel, index) => {
            const symbols = reel.querySelectorAll('.symbol');
            const centerSymbol = symbols[4]; // Центральный символ
            centerSymbol.classList.add('winning');
            
            setTimeout(() => {
                centerSymbol.classList.remove('winning');
            }, 1000);
        });
    }

    showMessage(message, type) {
        const messageElement = document.createElement('div');
        messageElement.className = `message ${type}`;
        messageElement.textContent = message;
        messageElement.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#e74c3c' : '#2ecc71'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            font-weight: bold;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;
        
        document.body.appendChild(messageElement);
        
        setTimeout(() => {
            messageElement.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                document.body.removeChild(messageElement);
            }, 300);
        }, 2000);
    }

    updateDisplay() {
        this.balanceElement.textContent = this.balance;
        this.updateBetDisplay();
    }
}

// Добавляем CSS анимации для сообщений
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Инициализация слот-машины при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    const slotMachine = new SlotMachine();
    
    // Добавляем дополнительные эффекты
    addParticleEffects();
});

function addParticleEffects() {
    // Создаем эффект частиц для выигрыша
    function createParticle() {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: #f39c12;
            border-radius: 50%;
            pointer-events: none;
            z-index: 999;
        `;
        
        const startX = Math.random() * window.innerWidth;
        const startY = window.innerHeight + 10;
        const endX = startX + (Math.random() - 0.5) * 200;
        const endY = startY - Math.random() * 300;
        
        particle.style.left = startX + 'px';
        particle.style.top = startY + 'px';
        
        document.body.appendChild(particle);
        
        const animation = particle.animate([
            { transform: 'translate(0, 0)', opacity: 1 },
            { transform: `translate(${endX - startX}px, ${endY - startY}px)`, opacity: 0 }
        ], {
            duration: 2000,
            easing: 'ease-out'
        });
        
        animation.onfinish = () => {
            document.body.removeChild(particle);
        };
    }
    
    // Запускаем эффект частиц каждые 100мс
    setInterval(createParticle, 100);
}
