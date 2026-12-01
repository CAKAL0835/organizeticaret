import React, { useState, useEffect } from 'react';
import { X, ShoppingCart, CreditCard, Smartphone, Plus, Minus, Star } from 'lucide-react';
import { Product, Order, UserData } from '../App';

interface MarketModalProps {
  products: Product[];
  user: UserData;
  onClose: () => void;
  onCreateOrder: (order: Order) => void;
}

const MarketModal: React.FC<MarketModalProps> = ({ products, user, onClose, onCreateOrder }) => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showMainMarket, setShowMainMarket] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: '',
    city: user.city
  });
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'google' | 'apple'>('card');
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });

  // Show featured product first, then main market
  const featuredProduct = products.find(p => p.isActive);

  useEffect(() => {
    if (!featuredProduct) {
      setShowMainMarket(true);
    }
  }, [featuredProduct]);

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product);
    setQuantity(1);
  };

  const handleQuantityChange = (change: number) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= selectedProduct!.stock) {
      setQuantity(newQuantity);
    }
  };

  const handleCheckout = () => {
    if (!selectedProduct) return;
    setShowCheckout(true);
  };

  const handleOrderComplete = () => {
    if (!selectedProduct) return;

    const order: Order = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      productId: selectedProduct.id,
      quantity,
      totalPrice: selectedProduct.price * quantity,
      customerInfo,
      paymentMethod,
      status: 'completed',
      createdAt: new Date().toISOString()
    };

    onCreateOrder(order);
    alert('Siparişiniz başarıyla tamamlandı!');
    onClose();
  };

  const handleCloseToMainMarket = () => {
    setShowMainMarket(true);
  };

  if (showCheckout && selectedProduct) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b">
            <h2 className="text-xl font-bold text-gray-800">Sipariş Tamamla</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Order Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-800 mb-2">Sipariş Özeti</h3>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">{selectedProduct.name}</span>
                <span className="font-medium">₺{selectedProduct.price}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Adet: {quantity}</span>
                <span className="font-medium">₺{selectedProduct.price * quantity}</span>
              </div>
              <div className="border-t pt-2 flex justify-between items-center font-bold">
                <span>Toplam</span>
                <span className="text-orange-600">₺{selectedProduct.price * quantity}</span>
              </div>
            </div>

            {/* Customer Info */}
            <div>
              <h3 className="font-medium text-gray-800 mb-3">Teslimat Bilgileri</h3>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Ad Soyad"
                  value={customerInfo.name}
                  onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
                <input
                  type="email"
                  placeholder="E-posta"
                  value={customerInfo.email}
                  onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
                <input
                  type="tel"
                  placeholder="Telefon"
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
                <textarea
                  placeholder="Adres"
                  value={customerInfo.address}
                  onChange={(e) => setCustomerInfo({...customerInfo, address: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 h-20"
                />
                <input
                  type="text"
                  placeholder="Şehir"
                  value={customerInfo.city}
                  onChange={(e) => setCustomerInfo({...customerInfo, city: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <h3 className="font-medium text-gray-800 mb-3">Ödeme Yöntemi</h3>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { id: 'card', label: 'Kredi Kartı', icon: CreditCard },
                  { id: 'google', label: 'Google Pay', icon: Smartphone },
                  { id: 'apple', label: 'Apple Pay', icon: Smartphone }
                ].map((method) => {
                  const Icon = method.icon;
                  return (
                    <button
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id as any)}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        paymentMethod === method.id
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Icon className="w-5 h-5 mx-auto mb-1 text-gray-600" />
                      <div className="text-xs font-medium text-gray-800">{method.label}</div>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === 'card' && (
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Kart Numarası"
                    value={cardData.number}
                    onChange={(e) => setCardData({...cardData, number: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={cardData.expiry}
                      onChange={(e) => setCardData({...cardData, expiry: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    />
                    <input
                      type="text"
                      placeholder="CVV"
                      value={cardData.cvv}
                      onChange={(e) => setCardData({...cardData, cvv: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Kart Sahibi"
                    value={cardData.name}
                    onChange={(e) => setCardData({...cardData, name: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={() => setShowCheckout(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Geri
              </button>
              <button
                onClick={handleOrderComplete}
                className="flex-1 bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 transition-colors font-medium"
              >
                Siparişi Tamamla
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show main market if no featured product or user clicked to see all products
  if (showMainMarket || !featuredProduct) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b">
            <h2 className="text-2xl font-bold text-gray-800">Market - Tüm Ürünler</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6">
            {products.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-600 mb-2">Henüz Ürün Yok</h3>
                <p className="text-gray-500">Yakında harika ürünler burada olacak!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <div key={product.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-gray-800 text-lg">{product.name}</h3>
                        <div className="flex flex-col items-end">
                          <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs font-medium mb-1">
                            {product.category}
                          </span>
                          {!product.isActive && (
                            <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-medium">
                              Satış Kapandı
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xl font-bold text-orange-600">₺{product.price}</span>
                        <span className="text-sm text-gray-500">Stok: {product.stock}</span>
                      </div>
                      <button
                        onClick={() => handleProductSelect(product)}
                        disabled={!product.isActive || product.stock === 0}
                        className={`w-full py-2 rounded-lg font-medium transition-colors ${
                          product.isActive && product.stock > 0
                            ? 'bg-orange-500 text-white hover:bg-orange-600'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        {product.isActive && product.stock > 0 ? 'İncele' : 'Satış Kapandı'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Show featured product first
  if (featuredProduct && !showMainMarket) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b">
            <h2 className="text-xl font-bold text-gray-800">Öne Çıkan Ürün</h2>
            <button onClick={handleCloseToMainMarket} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6">
            {/* Featured Product */}
            <div className="mb-6">
              <img
                src={featuredProduct.images[0]}
                alt={featuredProduct.name}
                className="w-full h-48 object-cover rounded-lg mb-3"
              />
              {featuredProduct.images.length > 1 && (
                <div className="flex space-x-2">
                  {featuredProduct.images.slice(1).map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`${featuredProduct.name} ${index + 2}`}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-gray-800 mb-2">{featuredProduct.name}</h3>
              <p className="text-gray-600 mb-4">{featuredProduct.description}</p>
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl font-bold text-orange-600">₺{featuredProduct.price}</span>
                <span className="text-sm text-gray-500">Stok: {featuredProduct.stock}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => handleProductSelect(featuredProduct)}
                className="w-full bg-orange-500 text-white py-3 rounded-lg font-medium hover:bg-orange-600 transition-colors flex items-center justify-center space-x-2"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Satın Al</span>
              </button>
              <button
                onClick={() => setShowMainMarket(true)}
                className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Tüm Ürünleri Gör
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (selectedProduct) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b">
            <button
              onClick={() => {
                setSelectedProduct(null);
                if (featuredProduct) {
                  setShowMainMarket(false);
                } else {
                  setShowMainMarket(true);
                }
              }}
              className="text-gray-500 hover:text-gray-700"
            >
              ← Geri
            </button>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6">
            {/* Product Images */}
            <div className="mb-6">
              <img
                src={selectedProduct.images[0]}
                alt={selectedProduct.name}
                className="w-full h-48 object-cover rounded-lg mb-3"
              />
              {selectedProduct.images.length > 1 && (
                <div className="flex space-x-2">
                  {selectedProduct.images.slice(1).map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`${selectedProduct.name} ${index + 2}`}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-gray-800 mb-2">{selectedProduct.name}</h3>
              <p className="text-gray-600 mb-4">{selectedProduct.description}</p>
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl font-bold text-orange-600">₺{selectedProduct.price}</span>
                <span className="text-sm text-gray-500">Stok: {selectedProduct.stock}</span>
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Adet</label>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center hover:bg-gray-300 disabled:opacity-50"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-xl font-medium w-12 text-center">{quantity}</span>
                <button
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= selectedProduct.stock}
                  className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center hover:bg-gray-300 disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Total Price */}
            <div className="bg-orange-50 rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-800">Toplam Tutar:</span>
                <span className="text-xl font-bold text-orange-600">₺{selectedProduct.price * quantity}</span>
              </div>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleCheckout}
              className="w-full bg-orange-500 text-white py-3 rounded-lg font-medium hover:bg-orange-600 transition-colors flex items-center justify-center space-x-2"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>Satın Al</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Fallback - should not reach here
  return null;
};

export default MarketModal;