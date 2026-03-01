import { useState } from 'react';
import { Header } from './header';
import { Avatar, InputField, PrimaryButton, SecondaryButton, MissionTag } from './ui-components';
import { CURRENT_USER } from './mock-data';
import { Mail, Briefcase, Shield } from 'lucide-react';

export function ProfilePage() {
  const [name, setName] = useState(CURRENT_USER.name);
  const [email, setEmail] = useState(CURRENT_USER.email);

  return (
    <>
      <Header title="Profile" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        <div className="max-w-[640px]">
          {/* Profile Card */}
          <div className="bg-white rounded-[6px] border border-[#CCCCCC] p-8 mb-6" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <div className="flex items-center gap-6 mb-8">
              <Avatar initials={CURRENT_USER.initials} size={80} />
              <div>
                <h2 className="text-[#333333]" style={{ fontSize: '24px', fontWeight: 700 }}>{CURRENT_USER.name}</h2>
                <div className="flex items-center gap-3 mt-2">
                  <span className="bg-[#FFE600] text-[#333333] px-2 py-0.5 rounded-[4px]" style={{ fontSize: '12px', fontWeight: 600 }}>
                    {CURRENT_USER.role}
                  </span>
                  <MissionTag mission={CURRENT_USER.mission} />
                </div>
              </div>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-[#F5F5F5] rounded-[6px] p-4 flex items-center gap-3">
                <Mail size={18} className="text-[#999999]" />
                <div>
                  <div className="text-[#999999]" style={{ fontSize: '11px' }}>Email</div>
                  <div className="text-[#333333]" style={{ fontSize: '13px' }}>{CURRENT_USER.email}</div>
                </div>
              </div>
              <div className="bg-[#F5F5F5] rounded-[6px] p-4 flex items-center gap-3">
                <Briefcase size={18} className="text-[#999999]" />
                <div>
                  <div className="text-[#999999]" style={{ fontSize: '11px' }}>Mission</div>
                  <div className="text-[#333333]" style={{ fontSize: '13px' }}>{CURRENT_USER.mission}</div>
                </div>
              </div>
              <div className="bg-[#F5F5F5] rounded-[6px] p-4 flex items-center gap-3">
                <Shield size={18} className="text-[#999999]" />
                <div>
                  <div className="text-[#999999]" style={{ fontSize: '11px' }}>Role</div>
                  <div className="text-[#333333]" style={{ fontSize: '13px' }}>{CURRENT_USER.role}</div>
                </div>
              </div>
            </div>

            {/* Edit Form */}
            <div className="border-t border-[#EEEEEE] pt-6">
              <h3 className="text-[#333333] mb-4" style={{ fontSize: '16px', fontWeight: 600 }}>Edit Profile</h3>
              <div className="flex flex-col gap-4">
                <InputField label="Full Name" value={name} onChange={setName} />
                <InputField label="Email" type="email" value={email} onChange={setEmail} />
                <div className="flex gap-3 mt-2">
                  <PrimaryButton>Save Changes</PrimaryButton>
                  <SecondaryButton onClick={() => { setName(CURRENT_USER.name); setEmail(CURRENT_USER.email); }}>
                    Cancel
                  </SecondaryButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
