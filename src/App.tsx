import React, { useState, useEffect } from 'react';

interface ExchangeRates {
  [key: string]: number;
}

interface ApiResponse {
  rates: ExchangeRates;
  base: string;
  date: string;
}

const CurrencyConverter: React.FC = () => {
  const [currencies, setCurrencies] = useState<string[]>([]);
  const [fromCurrency, setFromCurrency] = useState<string>('USD');
  const [toCurrency, setToCurrency] = useState<string>('EUR');
  const [amount, setAmount] = useState<number>(1);
  const [convertedAmount, setConvertedAmount] = useState<number>(0);
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Загрузка списка валют
    fetch('https://api.exchangerate-api.com/v4/latest/USD')
      .then(response => response.json())
      .then((data: ApiResponse) => {
        const currencyList = Object.keys(data.rates);
        setCurrencies(currencyList);
        setExchangeRates(data.rates);
        setIsLoading(false);
      })
      .catch(error => {
        console.error('Error fetching currencies:', error);
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!isLoading && exchangeRates[toCurrency] && exchangeRates[fromCurrency]) {
      const rate = exchangeRates[toCurrency] / exchangeRates[fromCurrency];
      setConvertedAmount(parseFloat((amount * rate).toFixed(4)));
    }
  }, [amount, fromCurrency, toCurrency, exchangeRates, isLoading]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setAmount(isNaN(value) ? 0 : value);
  };

  const handleConvertedAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && exchangeRates[fromCurrency] && exchangeRates[toCurrency]) {
      const rate = exchangeRates[fromCurrency] / exchangeRates[toCurrency];
      setAmount(parseFloat((value * rate).toFixed(4)));
      setConvertedAmount(value);
    }
  };

  const handleFromCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFromCurrency(e.target.value);
  };

  const handleToCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setToCurrency(e.target.value);
  };

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto', padding: '20px' }}>
      <h2>Currency Converter</h2>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <div>
          <input
            type="number"
            value={amount}
            onChange={handleAmountChange}
            style={{ padding: '8px', width: '100%' }}
          />
          <select
            value={fromCurrency}
            onChange={handleFromCurrencyChange}
            style={{ padding: '8px', width: '100%', marginTop: '5px' }}
          >
            {currencies.map(currency => (
              <option key={currency} value={currency}>{currency}</option>
            ))}
          </select>
        </div>
        
        <button onClick={swapCurrencies} style={{ padding: '8px' }}>
          ⇄
        </button>
        
        <div>
          <input
            type="number"
            value={convertedAmount}
            onChange={handleConvertedAmountChange}
            style={{ padding: '8px', width: '100%' }}
          />
          <select
            value={toCurrency}
            onChange={handleToCurrencyChange}
            style={{ padding: '8px', width: '100%', marginTop: '5px' }}
          >
            {currencies.map(currency => (
              <option key={currency} value={currency}>{currency}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        {amount} {fromCurrency} = {convertedAmount} {toCurrency}
      </div>
    </div>
  );
};

export default CurrencyConverter;