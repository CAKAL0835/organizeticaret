import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Gift } from 'lucide-react';

const PromoSlider: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 1,
      title: 'Süper Fırsatlar',
      description: 'Her gün yeni fırsatlar sizi bekliyor!',
      image: 'https://images.pexels.com/photos/230544/pexels-photo-230544.jpeg?auto=compress&cs=tinysrgb&w=800',
      discount: '%50 İndirim'
    },
    {
      id: 2,
      title: 'Teknoloji Ürünleri',
      description: 'En yeni teknoloji ürünleri burada!',
      image: 'https://images.pexels.com/photos/356056/pexels-photo-356056.jpeg?auto=compress&cs=tinysrgb&w=800',
      discount: '%30 İndirim'
    },
    {
      id: 3,
      title: 'Ev & Yaşam',
      description: 'Eviniz için en güzel ürünler',
      image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800',
      discount: '%40 İndirim'
    },
    {
      id: 4,
      title: 'Moda & Giyim',
      description: 'Trendy kıyafetlerle stilinizi yakalayın',
      image: 'https://images.pexels.com/photos/934070/pexels-photo-934070.jpeg?auto=compress&cs=tinysrgb&w=800',
      discount: '%60 İndirim'
    },
    {
      id: 5,
      title: 'Spor & Sağlık',
      description: 'Sağlıklı yaşam için gereken her şey',
      image: 'https://images.pexels.com/photos/841130/pexels-photo-841130.jpeg?auto=compress&cs=tinysrgb&w=800',
      discount: '%35 İndirim'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="relative">
        <div className="aspect-[4/1] relative overflow-hidden">
          <div 
            className="flex transition-transform duration-500 ease-in-out h-full"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {slides.map((slide) => (
              <div key={slide.id} className="w-full flex-shrink-0 relative">
                <div 
                  className="w-full h-full bg-cover bg-center relative"
                  style={{ backgroundImage: `url(${slide.image})` }}
                >
                  <div className="absolute inset-0 bg-black bg-opacity-40"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-white p-6">
                      <div className="inline-flex items-center bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-medium mb-3">
                        <Gift className="w-4 h-4 mr-1" />
                        {slide.discount}
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold mb-1">{slide.title}</h3>
                      <p className="text-sm opacity-90">{slide.description}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-2 rounded-full transition-all"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-2 rounded-full transition-all"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Dots Indicator */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentSlide ? 'bg-white' : 'bg-white bg-opacity-50'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Opportunities Button */}
      <div className="p-2">
        <button className="w-full bg-orange-500 text-white py-2 rounded-lg font-bold text-lg hover:bg-orange-600 transition-colors flex items-center justify-center">
          <Gift className="w-5 h-5 mr-2" />
          Fırsatları Gör
        </button>
      </div>
    </div>
  );
};

export default PromoSlider;