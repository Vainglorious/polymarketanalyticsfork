import { useState, useEffect } from 'react';
import { Item } from '../Dashboard';

const getData = async (selectedTraderName: string | null) => {
  const res = await fetch('/api/user-markets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ trader_name: selectedTraderName })
  });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const text = await res.text();
  if (!text) {
    throw new Error('Empty response from server');
  }
  return JSON.parse(text);
};

const getTraders = async () => {
  const res = await fetch('/api/traders', { method: 'POST' });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const data = await res.json();
  return data.data.map((item: { trader_name: string }) => item.trader_name);
};

export const useData = (selectedTraderName: string) => {
  const [items, setItems] = useState<Item[]>([]);
  const [traderNames, setTraderNames] = useState<string[]>([]);
  const [isLoadingTraders, setIsLoadingTraders] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getData(selectedTraderName);
      setItems(data.data);
    };

    const fetchTraders = async () => {
      try {
        const tradersData = await getTraders();
        const uniqueTraderNames = Array.from(new Set(tradersData as string[]));
        setTraderNames(uniqueTraderNames);

        if (!uniqueTraderNames.includes('Wook Capital')) {
          setTraderNames((prev) => [...prev, 'Wook Capital']);
        }
      } catch (error) {
        console.error('Error fetching traders:', error);
      } finally {
        setIsLoadingTraders(false);
      }
    };

    fetchData();
    fetchTraders();
  }, [selectedTraderName]);

  return { items, traderNames, isLoadingTraders };
};
