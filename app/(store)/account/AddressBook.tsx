'use client';

import { useState } from 'react';

interface Address {
  id: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}

export default function AddressBook() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const deleteAddress = (id: string) => {
    setAddresses(addresses.filter((addr) => addr.id !== id));
  };

  const setDefault = (id: string) => {
    setAddresses(
      addresses.map((addr) => ({
        ...addr,
        isDefault: addr.id === id,
      }))
    );
  };

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-8">
        <p className="text-sm text-brand-plum/50 font-light">
          {addresses.length === 0 ? 'No saved addresses yet.' : `${addresses.length} saved`}
        </p>
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="boutique-btn-secondary !px-5 !py-2.5 text-[11px]"
        >
          Add address
        </button>
      </div>

      {showForm && (
        <div className="border border-brand-burgundy/15 bg-white/40 p-6 mb-8">
          <h3 className="font-serif italic text-xl text-brand-burgundy mb-5 font-light">
            {editingId ? 'Edit address' : 'New address'}
          </h3>
          <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
                Full name
              </label>
              <input type="text" className="boutique-input border border-brand-burgundy/15" placeholder="Ama Mensah" />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
                Phone
              </label>
              <input type="tel" className="boutique-input border border-brand-burgundy/15" placeholder="059 XXX XXXX" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
                Street name
              </label>
              <input type="text" className="boutique-input border border-brand-burgundy/15" placeholder="Street name, landmark, or nearby place" />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
                City
              </label>
              <input type="text" className="boutique-input border border-brand-burgundy/15" placeholder="Accra" />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
                Region
              </label>
              <input type="text" className="boutique-input border border-brand-burgundy/15" placeholder="Greater Accra" />
            </div>
            <div className="md:col-span-2 flex flex-col sm:flex-row gap-3 pt-2">
              <button type="submit" className="boutique-btn-primary flex-1">
                Save address
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className="boutique-btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {addresses.length === 0 && !showForm ? (
        <div className="py-12 text-center border border-brand-burgundy/10 bg-white/30">
          <p className="font-serif italic text-lg text-brand-burgundy mb-2">No addresses yet</p>
          <p className="text-sm text-brand-plum/50 font-light mb-6">
            Add one for faster checkout next time.
          </p>
          <button type="button" onClick={() => setShowForm(true)} className="boutique-btn-primary">
            Add address
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {addresses.map((address) => (
            <div
              key={address.id}
              className={`border p-5 ${
                address.isDefault ? 'border-brand-burgundy bg-brand-latte/20' : 'border-brand-burgundy/15 bg-white/40'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="font-medium text-brand-plum">{address.name}</p>
                  <p className="text-sm text-brand-plum/55">{address.phone}</p>
                </div>
                {address.isDefault && (
                  <span className="text-[10px] uppercase tracking-[0.16em] text-brand-burgundy">Default</span>
                )}
              </div>
              <div className="text-sm text-brand-plum/70 font-light space-y-0.5 mb-4">
                <p>{address.street}</p>
                <p>
                  {address.city}, {address.state} {address.zipCode}
                </p>
                <p>{address.country}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(address.id);
                    setShowForm(true);
                  }}
                  className="text-[11px] uppercase tracking-[0.14em] text-brand-burgundy border border-brand-burgundy/20 px-3 py-2 hover:bg-brand-latte/40"
                >
                  Edit
                </button>
                {!address.isDefault && (
                  <button
                    type="button"
                    onClick={() => setDefault(address.id)}
                    className="text-[11px] uppercase tracking-[0.14em] text-brand-plum/60 border border-brand-burgundy/15 px-3 py-2 hover:text-brand-burgundy"
                  >
                    Set default
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteAddress(address.id)}
                  className="text-[11px] uppercase tracking-[0.14em] text-brand-burgundy/50 border border-brand-burgundy/10 px-3 py-2 hover:border-brand-burgundy/30"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
