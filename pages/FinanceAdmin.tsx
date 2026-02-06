
import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import { jsPDF } from 'jspdf';
import { CreditCard, Search, Printer, Download, Filter, FileText, Mail, Bell } from 'lucide-react';

const FinanceAdmin: React.FC = () => {
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDate, setFilterDate] = useState('');

    useEffect(() => {
        fetchTransactions();
    }, []);

    const [reminderTarget, setReminderTarget] = useState<number>(95);
    const [sendingReminders, setSendingReminders] = useState(false);

    const handleSendReminders = async () => {
        const term = 1; // TODO: Dynamic Term
        const year = new Date().getFullYear();

        if (window.confirm(`Send reminders to all parents who have paid LESS than ${reminderTarget}% of fees? \n(Note: Parents who have paid ≥ 95% will NOT be contacted)`)) {
            setSendingReminders(true);
            try {
                const res = await adminService.sendGeneralReminders(term, year, reminderTarget);
                alert(res.message);
            } catch (error) {
                alert('Failed to send reminders');
            } finally {
                setSendingReminders(false);
            }
        }
    };

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const data = await adminService.getAllTransactions();
            setTransactions(data);
        } catch (error) {
            console.error('Error fetching transactions:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredTransactions = transactions.filter(txn => {
        const matchesSearch = txn.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            txn._id.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDate = filterDate ? new Date(txn.date).toISOString().split('T')[0] === filterDate : true;
        return matchesSearch && matchesDate;
    });

    const handlePrintReceipt = (txn: any) => {
        const doc = new jsPDF();
        doc.setFillColor(0, 0, 0);
        doc.rect(0, 0, 210, 40, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.text('EDUCONTROL PRO', 20, 25);
        doc.setFontSize(10);
        doc.text('OFFICIAL PAYMENT RECEIPT', 20, 32);
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(12);
        doc.text(`Receipt ID: ${txn._id.slice(-8).toUpperCase()}`, 20, 55);
        doc.text(`Date: ${new Date(txn.date).toLocaleDateString()}`, 140, 55);
        doc.line(20, 60, 190, 60);
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('STUDENT INFORMATION', 20, 70);
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(11);
        doc.text(`Name: ${txn.studentName}`, 20, 78);
        doc.text(`Grade: Grade ${txn.classLevel} ${txn.stream || ''}`, 20, 84);
        doc.text(`Academic Year: ${txn.academicYear} (Term ${txn.term})`, 20, 90);
        doc.line(20, 100, 190, 100);
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('TRANSACTION DETAILS', 20, 110);
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(11);
        doc.text('Description:', 20, 118);
        doc.text('Tuition Fee Payment', 60, 118);
        doc.text('Amount Paid:', 20, 126);
        doc.text(`KES ${txn.amount.toLocaleString()}`, 60, 126);
        doc.text('Payment Mode:', 20, 134);
        doc.text('Standard', 60, 134);
        doc.setFillColor(245, 245, 245);
        doc.rect(20, 150, 170, 20, 'F');
        doc.setFontSize(14);
        doc.text(`TOTAL PAID: KES ${txn.amount.toLocaleString()}`, 85, 163);
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text('This is a computer-generated document. No signature required.', 105, 280, { align: 'center' });
        doc.text('Thank you for choosing EduControl Pro School Management Systems.', 105, 285, { align: 'center' });
        doc.save(`receipt-${txn._id.slice(-8)}.pdf`);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <CreditCard className="text-blue-600" />
                        Financial Reports
                    </h2>
                    <p className="text-gray-500">Global transaction history and receipt generation.</p>
                </div>
                <div className="flex gap-4 items-center">
                    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm">
                        <Bell className="text-orange-500" size={16} />
                        <span className="text-xs font-bold text-gray-500 uppercase">Reminder Target:</span>
                        <select
                            value={reminderTarget}
                            onChange={(e) => setReminderTarget(Number(e.target.value))}
                            className="text-sm font-bold text-gray-900 bg-transparent outline-none cursor-pointer"
                        >
                            <option value={50}>50% (Start of Term)</option>
                            <option value={80}>80% (Mid Term)</option>
                            <option value={95}>95% (Term End)</option>
                            <option value={100}>100% (Strict)</option>
                        </select>
                        <button
                            onClick={handleSendReminders}
                            disabled={sendingReminders}
                            className="ml-2 px-3 py-1 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50"
                        >
                            {sendingReminders ? 'Sending...' : 'Send'}
                        </button>
                    </div>

                    <div className="p-3 bg-white border border-gray-200 rounded-xl shadow-sm flex items-center gap-4">
                        <div className="text-center px-4">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Collections</p>
                            <p className="text-xl font-black text-green-600">
                                KES {transactions.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by student name or receipt ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                    />
                </div>
                <div className="flex gap-2 items-center">
                    <span className="text-xs font-bold text-gray-400 uppercase">Filter Date:</span>
                    <input
                        type="date"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                        className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    {filterDate && (
                        <button
                            onClick={() => setFilterDate('')}
                            className="text-xs font-bold text-red-500 hover:text-red-700"
                        >
                            Clear
                        </button>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-gray-500 font-medium">Loading transactions...</div>
                ) : (
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                <th className="px-6 py-4">Receipt ID</th>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">Student</th>
                                <th className="px-6 py-4">Class</th>
                                <th className="px-6 py-4 text-right">Amount</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredTransactions.length > 0 ? filteredTransactions.map((txn) => (
                                <tr key={txn._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 font-mono text-xs font-bold text-gray-500">
                                        #{txn._id.slice(-8).toUpperCase()}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-900">
                                        {new Date(txn.date).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-sm font-bold text-gray-900">{txn.studentName}</p>
                                    </td>
                                    <td className="px-6 py-4 text-xs font-bold text-gray-500">
                                        Grade {txn.classLevel} {txn.stream}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-black">
                                            KES {txn.amount.toLocaleString()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => handlePrintReceipt(txn)}
                                            className="px-3 py-1.5 border border-gray-200 text-gray-700 rounded-lg text-xs font-bold hover:bg-gray-50 transition-colors flex items-center gap-2 ml-auto"
                                        >
                                            <Printer size={14} /> Print Receipt
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} className="py-20 text-center text-gray-400 font-medium italic">
                                        No transactions found matching your search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default FinanceAdmin;
