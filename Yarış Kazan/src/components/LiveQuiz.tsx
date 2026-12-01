import React, { useState, useEffect } from 'react';
import { Clock, Users, Trophy, ArrowLeft, Lock, Radio } from 'lucide-react';
import { UserData, Question, Order, Product } from '../App';

interface LiveQuizProps {
  user: UserData;
  questions: Question[];
  orders: Order[];
  products: Product[];
  requiredProductId?: string;
  onExit: () => void;
}

const LiveQuiz: React.FC<LiveQuizProps> = ({ user, questions, orders, products, requiredProductId, onExit }) => {
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [participantCount, setParticipantCount] = useState(1247);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showFinalMessage, setShowFinalMessage] = useState(false);
  const [waitingForQuestion, setWaitingForQuestion] = useState(true);

  useEffect(() => {
    // Simulate question appearing
    const timer = setTimeout(() => {
      setCurrentQuestion(questions[0]);
      setTimeLeft(questions[0]?.timeLimit || 30);
      setWaitingForQuestion(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [questions]);

  useEffect(() => {
    if (currentQuestion && timeLeft > 0 && !isAnswered) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft, currentQuestion, isAnswered]);

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
    setShowConfirmation(true);
  };

  const handleConfirmAnswer = () => {
    setIsAnswered(true);
    setShowConfirmation(false);

    // Simulate participant elimination (silent: the player is never told whether the answer was correct)
    setTimeout(() => {
      setParticipantCount(prev => Math.max(5, prev - Math.floor(Math.random() * 200 + 50)));
    }, 2000);

    // Show final message when 5 participants remain
    if (participantCount <= 5) {
      setTimeout(() => setShowFinalMessage(true), 3000);
    }
  };

  const handleChangeAnswer = () => {
    setSelectedAnswer(null);
    setShowConfirmation(false);
  };

  const urgent = timeLeft <= 3;

  const renderFinal = () => {
    const userHasRequiredProduct =
      requiredProductId &&
      orders.some(
        order =>
          order.userId === user.id &&
          order.productId === requiredProductId &&
          order.status === 'completed'
      );
    const requiredProduct = products.find(p => p.id === requiredProductId);

    if (requiredProductId && !userHasRequiredProduct) {
      return (
        <>
          <h2 className="text-3xl font-extrabold mb-4">ÜZGÜNÜZ!</h2>
          <p className="text-xl mb-2">Son 5 kişi arasındasınız ama...</p>
          <p className="text-lg opacity-90 mb-4">
            Ödül alabilmek için "{requiredProduct?.name}" ürünü satın almış olmanız gerekiyordu.
          </p>
          <div className="bg-white/20 rounded-lg p-4">
            <p className="text-sm">Bir sonraki yarışmada şansınızı deneyin!</p>
          </div>
        </>
      );
    }

    return (
      <>
        <h2 className="text-3xl font-extrabold mb-4">TEBRİKLER!</h2>
        <p className="text-xl mb-2">Son 5 kişi arasındasınız!</p>
        <p className="text-lg opacity-90 mb-6">Final turuna hoş geldiniz</p>
        <div className="bg-white/20 rounded-lg p-4">
          <p className="text-sm">Kısa süre sonra canlı yayına bağlanacaksınız</p>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-surface font-sans text-on-surface flex flex-col w-full">
      {/* Header */}
      <div className="bg-surface-container-lowest/80 backdrop-blur-xl px-4 h-16 flex justify-between items-center">
        <button onClick={onExit} className="flex items-center text-on-surface hover:text-primary">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Çıkış
        </button>
        <div className="text-center">
          <div className="text-[10px] uppercase tracking-wider text-on-surface-variant">Kalan Yarışmacı</div>
          <div className="text-secondary text-lg font-extrabold tabular-nums">{participantCount.toLocaleString('tr-TR')}</div>
        </div>
        <div
          className={`w-14 h-14 rounded-full border-4 flex items-center justify-center text-lg font-extrabold tabular-nums ${
            urgent ? 'border-primary-container text-primary-container animate-pulse' : 'border-secondary text-secondary'
          }`}
        >
          {timeLeft}
        </div>
      </div>

      {/* Live Stream */}
      <div className="bg-black aspect-video relative">
        <iframe
          src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&mute=1"
          className="w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
        <div className="absolute top-3 left-3 bg-primary-container text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          CANLI YAYINDA
        </div>
      </div>

      {/* Question Area */}
      <div className="flex-1 p-4">
        {waitingForQuestion && (
          <div className="bg-surface-container-high rounded-xl shadow-2xl p-6 text-center">
            <div className="animate-pulse">
              <div className="w-16 h-16 bg-primary-container rounded-full mx-auto mb-4 flex items-center justify-center">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold mb-2">Soru Bekleniyor...</h2>
              <p className="text-on-surface-variant">Sunucu soruyu hazırlıyor</p>
            </div>
          </div>
        )}

        {currentQuestion && !isAnswered && (
          <div className="bg-surface-container/85 backdrop-blur-xl rounded-xl shadow-2xl p-5">
            <div className="text-center mb-5">
              <h2 className="text-[22px] leading-7 font-bold tracking-tight mb-3">{currentQuestion.text}</h2>
              <div className="flex items-center justify-center gap-4 text-xs text-on-surface-variant">
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  {timeLeft} saniye
                </div>
                <div className="flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  {participantCount.toLocaleString('tr-TR')} kişi
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  disabled={timeLeft === 0}
                  className={`p-4 rounded-2xl text-left border transition-all ${
                    selectedAnswer === index
                      ? 'border-primary-container bg-primary-container/10 shadow-[0_0_16px_rgba(255,107,0,0.35)]'
                      : 'border-slate-700/60 bg-surface-container-high/70 hover:border-primary-container/60'
                  } ${timeLeft === 0 ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 font-bold ${
                        selectedAnswer === index ? 'bg-primary-container text-white' : 'bg-surface-container-highest text-on-surface-variant'
                      }`}
                    >
                      {String.fromCharCode(65 + index)}
                    </div>
                    <span className="font-semibold">{option}</span>
                  </div>
                </button>
              ))}
            </div>

            {timeLeft <= 10 && timeLeft > 0 && (
              <p className="mt-4 text-center text-primary-container font-semibold animate-pulse">
                Lütfen cevabınızı {timeLeft} saniye içinde onaylayın!
              </p>
            )}
          </div>
        )}

        {/* Neutral state: no correct/incorrect feedback is ever shown */}
        {isAnswered && !showFinalMessage && (
          <div className="bg-surface-container-high rounded-xl shadow-2xl p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-surface-container-highest mx-auto mb-4 flex items-center justify-center">
              <Lock className="w-8 h-8 text-secondary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Cevabın Kilitlendi</h2>
            <p className="text-on-surface-variant mb-4">Sonuçlar yayında açıklanmaz; bir sonraki soruyu bekle.</p>
            <div className="text-sm text-outline">
              Kalan yarışmacı: <span className="tabular-nums">{participantCount.toLocaleString('tr-TR')}</span>
            </div>
          </div>
        )}

        {showFinalMessage && (
          <div className="bg-gradient-to-r from-secondary-container to-primary-container rounded-xl shadow-2xl p-8 text-center text-white">
            <Trophy className="w-20 h-20 mx-auto mb-4" />
            {renderFinal()}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && selectedAnswer !== null && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-surface-container-high rounded-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold mb-4">Cevabını onayla</h3>
            <div className="bg-primary-container/10 border border-primary-container/40 rounded-lg p-3 mb-4">
              <p className="text-sm text-on-surface-variant">Seçtiğin cevap:</p>
              <p className="font-semibold">
                {String.fromCharCode(65 + selectedAnswer)}. {currentQuestion?.options[selectedAnswer]}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleChangeAnswer}
                className="flex-1 bg-surface-container-highest py-3 rounded-lg hover:brightness-125"
              >
                Değiştir
              </button>
              <button
                onClick={handleConfirmAnswer}
                className="flex-1 bg-primary-container text-white py-3 rounded-lg font-bold hover:brightness-110"
              >
                Onayla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveQuiz;
