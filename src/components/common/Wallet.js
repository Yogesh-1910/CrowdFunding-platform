import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const Wallet = () => {
    const { user, updateUser } = useAuth();
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAddFunds = async (e) => {
        e.preventDefault();
        if (loading) return;
        setLoading(true);

        try {
            const { data: order } = await axios.post(`${API_URL}/payment/create-order`, { amount });

            const options = {
                key: 'rzp_test_RMz5ZQhNZCALpo', // IMPORTANT: Replace with your Key ID
                amount: order.amount,
                currency: "INR",
                name: "CineShare Wallet",
                description: "Add Funds to Wallet",
                order_id: order.id,
                handler: async function (response) {
                    const verificationData = { ...response, amount, userId: user.id };
                    try {
                        const { data } = await axios.post(`${API_URL}/payment/verify-payment`, verificationData);
                        if (data.success) {
                            updateUser({ ...user, wallet_balance: data.newBalance });
                            alert("Funds added successfully!");
                            setAmount('');
                        } else {
                            alert("Payment verification failed. Please contact support.");
                        }
                    } catch (error) {
                        alert("Error verifying payment. Please check your balance or contact support.");
                    }
                },
                prefill: { name: user.name, email: user.email },
                theme: { color: "#00a8e1" }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response){
                alert("Payment failed. Please try again.");
                console.error(response.error);
            });
            rzp.open();

        } catch (error) {
            alert("Could not create payment order. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="profile-card" style={{ marginTop: '30px' }}>
            <h3>My Wallet</h3>
            <div className="profile-header-info">
                <h4>Current Balance: <span className="wallet-balance">${Number(user?.wallet_balance || 0).toLocaleString()}</span></h4>
            </div>
            <form onSubmit={handleAddFunds} style={{ marginTop: '20px' }}>
                <div className="form-group">
                    <label htmlFor="amount">Add Funds (INR)</label>
                    <input
                        id="amount" type="number" value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="Enter amount to add" min="1" required
                    />
                </div>
                <button type="submit" className="btn btn-secondary" disabled={loading}>
                    {loading ? 'Processing...' : 'Add Funds'}
                </button>
            </form>
        </div>
    );
};

export default Wallet;