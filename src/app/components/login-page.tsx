import { useState } from 'react';
import { useNavigate } from 'react-router';
import { InputField, PrimaryButton } from './ui-components';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#161D23] flex items-center justify-center" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="w-full max-w-[420px]">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-2 mb-3">
            <svg width="48" height="48" viewBox="0 0 40 40">
              <polygon points="20,4 36,36 4,36" fill="#FFE600" />
            </svg>
            <span className="text-white" style={{ fontSize: '36px', fontWeight: 700 }}>EY</span>
          </div>
          <p className="text-[#999999]" style={{ fontSize: '14px' }}>Workforce Planner — Digital Engineering</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-[8px] p-8" style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}>
          <h2 className="text-[#333333] mb-6 text-center" style={{ fontSize: '20px', fontWeight: 700 }}>Sign In</h2>
          <div className="flex flex-col gap-4">
            <InputField label="Email" type="email" value={email} onChange={setEmail} placeholder="name@ey.com" />
            <InputField label="Password" type="password" value={password} onChange={setPassword} placeholder="Enter your password" />
            <PrimaryButton onClick={() => navigate('/')} className="w-full mt-2">
              Sign In
            </PrimaryButton>
            <button
              onClick={() => navigate('/')}
              className="w-full h-[40px] border border-[#CCCCCC] rounded-[4px] text-[#333333] hover:bg-[#F5F5F5] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              style={{ fontSize: '14px', fontWeight: 500 }}
            >
              <svg width="18" height="18" viewBox="0 0 21 21">
                <path d="M10.5 1.5C5.53 1.5 1.5 5.53 1.5 10.5s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9z" fill="none" stroke="#333" strokeWidth="1"/>
                <path d="M5 10.5h11M10.5 5v11" stroke="#333" strokeWidth="1"/>
              </svg>
              Sign in with Microsoft
            </button>
          </div>
        </div>

        <p className="text-center text-[#999999] mt-8" style={{ fontSize: '12px' }}>
          &copy; 2025 EY Internal Tools
        </p>
      </div>
    </div>
  );
}
