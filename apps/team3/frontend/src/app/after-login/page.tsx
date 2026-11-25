'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AfterLogin() {
  const router = useRouter();

  useEffect(() => {
    const check = async () => {
      const res = await fetch('/api/me');
      const data = await res.json();
      console.log('res data:', res);

      if (!data.employee) {
        router.push('/setup');
        return;
      }

      if (data.employee.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/user');
      }
    };

    check();
  }, []);

  return <div>Loading...</div>;
}
