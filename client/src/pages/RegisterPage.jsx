import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MdPerson, MdEmail, MdLock, MdVisibility, MdVisibilityOff, MdArrowForward, MdCheckCircle } from 'react-icons/md';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      return setError('Password dan konfirmasi password tidak cocok');
    }

    if (formData.password.length < 6) {
      return setError('Password minimal 6 karakter');
    }

    setIsLoading(true);

    const result = await register(formData.nama, formData.email, formData.password);
    
    if (result.success) {
      setIsSuccess(true);
      setIsLoading(false);
      // Reset form after success
      setFormData({ nama: '', email: '', password: '', confirmPassword: '' });
      // Redirect to login page after showing success
      setTimeout(() => {
        navigate('/login');
      }, 1800);
    } else {
      setError(result.message);
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-0">
      {/* Ambient Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[var(--accent-primary)]/10 blur-[120px] rounded-full animate-float pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[var(--accent-secondary)]/5 blur-[150px] rounded-full animate-float pointer-events-none" style={{animationDelay: '-5s'}}></div>
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: `radial-gradient(var(--dot-color) 1px, transparent 1px)`, backgroundSize: '40px 40px', opacity: 'var(--dot-opacity)' }}></div>

      <main className="relative z-10 w-full min-h-screen flex flex-col items-center justify-center overflow-hidden py-8 px-4">
        {/* Glass Card */}
        <div className="bg-[var(--card-bg)] backdrop-blur-[12px] border border-[var(--card-border)] shadow-[var(--card-shadow)] p-8 rounded-2xl relative overflow-hidden flex flex-col gap-6 w-full max-w-md my-4 animate-fadeInUp">
          {/* Top shine accent */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

          {/* Brand Identity */}
          <div className="flex flex-col items-center animate-fadeInDown">
            <div className="w-16 h-16 bg-[var(--accent-primary)] rounded-xl flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(255,212,0,0.3)] hover:shadow-[0_0_32px_rgba(255,212,0,0.5)] transition-shadow duration-500 cursor-default">
              <MdCheckCircle className="text-[#231b00] text-[32px]" />
            </div>
            <h1 className="text-[32px] leading-[40px] font-bold tracking-tighter text-[var(--text-primary)]">AHP Eval</h1>
            <p className="text-[14px] leading-[20px] font-semibold text-[var(--text-secondary)] uppercase tracking-widest mt-1">Create Account</p>
          </div>

          {/* Error Message with shake */}
          {error && (
            <div className="bg-[rgba(255,71,87,0.1)] border border-[#ffb4ab] text-[#ffb4ab] p-3 rounded-lg text-sm flex items-center gap-2 error-toast">
              <span className="text-lg">⚠</span>
              <span>{error}</span>
            </div>
          )}

          {/* Success Message */}
          {isSuccess && (
            <div className="bg-[rgba(0,219,232,0.1)] border border-[#00dbe8]/50 text-[#00dbe8] p-3 rounded-lg text-sm flex items-center gap-2 animate-fadeInDown">
              <MdCheckCircle className="text-lg" />
              <span>Registrasi berhasil! Mengarahkan ke halaman login...</span>
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Username Field */}
            <div className="floating-label-input relative group animate-fadeInUp stagger-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none input-icon transition-colors duration-300">
                <MdPerson className="text-[20px]" />
              </div>
              <input 
                type="text"
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                placeholder=" "
                required
                className="block w-full pl-[52px] pr-4 py-3.5 bg-[var(--input-bg)] border border-[var(--input-border)] rounded-lg text-[var(--input-text)] placeholder:text-transparent transition-all duration-300"
              />
              <label className="absolute left-[52px] top-1/2 -translate-y-1/2 text-[var(--text-secondary)] text-[16px] transition-all duration-300 pointer-events-none">
                Username
              </label>
            </div>

            {/* Email Field */}
            <div className="floating-label-input relative group animate-fadeInUp stagger-2">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none input-icon transition-colors duration-300">
                <MdEmail className="text-[20px]" />
              </div>
              <input 
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder=" "
                required
                className="block w-full pl-[52px] pr-4 py-3.5 bg-[var(--input-bg)] border border-[var(--input-border)] rounded-lg text-[var(--input-text)] placeholder:text-transparent transition-all duration-300"
              />
              <label className="absolute left-[52px] top-1/2 -translate-y-1/2 text-[var(--text-secondary)] text-[16px] transition-all duration-300 pointer-events-none">
                Email Address
              </label>
            </div>

            {/* Password Field */}
            <div className="floating-label-input relative group animate-fadeInUp stagger-3">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none input-icon transition-colors duration-300">
                <MdLock className="text-[20px]" />
              </div>
              <input 
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder=" "
                required
                minLength={6}
                className="block w-full pl-[52px] pr-[52px] py-3.5 bg-[var(--input-bg)] border border-[var(--input-border)] rounded-lg text-[var(--input-text)] placeholder:text-transparent transition-all duration-300"
              />
              <label className="absolute left-[52px] top-1/2 -translate-y-1/2 text-[var(--text-secondary)] text-[16px] transition-all duration-300 pointer-events-none">
                Password
              </label>
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer z-10"
                tabIndex={-1}
              >
                {showPassword ? <MdVisibilityOff className="text-[20px]" /> : <MdVisibility className="text-[20px]" />}
              </button>
            </div>

            {/* Confirm Password Field */}
            <div className="floating-label-input relative group animate-fadeInUp stagger-4">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none input-icon transition-colors duration-300">
                <MdLock className="text-[20px]" />
              </div>
              <input 
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder=" "
                required
                className="block w-full pl-[52px] pr-[52px] py-3.5 bg-[var(--input-bg)] border border-[var(--input-border)] rounded-lg text-[var(--input-text)] placeholder:text-transparent transition-all duration-300"
              />
              <label className="absolute left-[52px] top-1/2 -translate-y-1/2 text-[var(--text-secondary)] text-[16px] transition-all duration-300 pointer-events-none">
                Confirm Password
              </label>
              <button
                type="button"
                onClick={toggleConfirmPasswordVisibility}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer z-10"
                tabIndex={-1}
              >
                {showConfirmPassword ? <MdVisibilityOff className="text-[20px]" /> : <MdVisibility className="text-[20px]" />}
              </button>
            </div>

            {/* Register Button */}
            <button 
              type="submit"
              disabled={isLoading || isSuccess}
              className={`btn-submit w-full py-3.5 text-[16px] font-semibold rounded-lg transform transition-all duration-300 flex items-center justify-center gap-2 mt-2 animate-fadeInUp stagger-5 ${
                isSuccess 
                  ? 'bg-[var(--accent-success)] text-[#00363a] shadow-[0_0_20px_rgba(0,219,232,0.4)]' 
                  : 'bg-[var(--accent-primary)] text-[#231b00] animate-pulse-glow hover:shadow-[0_0_36px_rgba(255,212,0,0.55)]'
              } ${isLoading || isSuccess ? 'opacity-90 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {isSuccess ? (
                <>
                  <MdCheckCircle className="text-[20px]" />
                  Akun Terdaftar!
                </>
              ) : isLoading ? (
                <>
                  <span className="animate-spin-slow text-xl">⟳</span>
                  Registering...
                </>
              ) : (
                <>
                  Create Account
                  <MdArrowForward className="text-[20px]" />
                </>
              )}
            </button>
          </form>

          {/* Login & Legal */}
          <div className="text-center animate-fadeInUp" style={{ animationDelay: '0.5s' }}>
            <p className="text-[16px] leading-[24px] text-[var(--text-secondary)]">
              Already have an account?{' '}
              <Link to="/login" className="text-[var(--accent-secondary)] hover:text-[var(--accent-primary)] font-semibold transition-colors underline-offset-2 hover:underline">
                Login
              </Link>
            </p>
            <div className="mt-6 pt-6 border-t border-[var(--glass-border)] flex flex-col gap-1">
              <p className="text-[13px] leading-[18px] text-[var(--text-muted)] uppercase tracking-tighter">
                Powered by Analytic Hierarchy Process v2.4.0
              </p>
              <div className="flex justify-center gap-4 text-[var(--text-muted)] text-[13px]">
                <a href="#" className="hover:text-[var(--accent-primary)] transition-colors cursor-pointer">
                  Security
                </a>
                <span className="opacity-20">•</span>
                <a href="#" className="hover:text-[var(--accent-primary)] transition-colors cursor-pointer">
                  Compliance
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* System Message */}
        <div className="mt-6 flex items-center justify-center gap-2 text-[#d0c6ab]/40 text-[13px] bg-[rgba(17,14,5,0.5)] py-1.5 px-4 rounded-full backdrop-blur-sm border border-white/5 mx-auto max-w-fit animate-fadeInUp" style={{ animationDelay: '0.6s' }}>
          <span>✓</span>
          <span>Secure 256-bit encrypted authentication</span>
        </div>
      </main>
    </div>
  );
};

export default RegisterPage;
