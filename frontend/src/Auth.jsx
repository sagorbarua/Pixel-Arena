import React, { useState } from 'react';
import AuthArt from './AuthArt.jsx';
import { AvatarPicker } from './components/UI.jsx';
import { genderOptions } from './domain/validation.js';
import { authenticateDemo, registerDemo } from './services/demoAuth.js';

const pageTitles = {
    login: 'Welcome back, player.',
    signup: 'Begin your adventure.',
    google: 'Choose a demo account',
    profile: 'Create your player.',
    reset: 'Reset your password.',
};

function LoginForm({ onSubmit, onReset, error, showPassword, togglePassword }) {
    return (
        <>
            <div className="or">or sign in with email</div>
            <form onSubmit={onSubmit}>
                <label>Email or username<input name="identity" required autoComplete="username" /></label>
                <label>Password<div className="password">
                    <input name="password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" />
                    <button type="button" className="link" onClick={togglePassword}>{showPassword ? 'Hide' : 'Show'}</button>
                </div></label>
                <button type="button" className="link" onClick={onReset}>Forgot password?</button>
                <p className="error">{error}</p>
                <button className="primary full">▶ ENTER THE ARENA</button>
            </form>
            <div className="demo">
                DEMO ONLY — use sample credentials.<br />Customer: player@example.com / Pixel123!<br />Admin: admin@example.com / Admin123!
            </div>
        </>
    );
}

function ProfileSetupForm({ email, error, onSubmit }) {
    return (
        <form onSubmit={onSubmit}>
            <label>Full name<input name="name" required maxLength={60} /></label>
            <label>Username<input name="username" required minLength={3} pattern="[A-Za-z0-9_]+" /></label>
            <label>Google email<input readOnly value={email} /></label>
            <label>Password<input name="password" required type="password" minLength={8} /></label>
            <label>Confirm password<input name="confirm" required type="password" minLength={8} /></label>
            <div className="fields">
                <label>Age<input name="age" type="number" min={10} max={120} required /></label>
                <label>Gender<select name="gender" required defaultValue="">
                    <option value="">Select</option>
                    {genderOptions.map(gender => <option key={gender}>{gender}</option>)}
                </select></label>
            </div>
            <label>Phone<input name="phone" type="tel" required pattern="(01[3-9][0-9]{8}|\+8801[3-9][0-9]{8})" /></label>
            <AvatarPicker />
            <p className="error">{error}</p>
            <button className="primary full">Complete profile</button>
        </form>
    );
}

export default function Auth({ onLogin, users, onRegister, theme, toggle }) {
    const [page, setPage] = useState('login');
    const [entryPage, setEntryPage] = useState('login');
    const [error, setError] = useState('');
    const [email, setEmail] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const isLogin = page === 'login';
    const usePlatformScene = page === 'signup' || page === 'profile' ||
        (page === 'google' && entryPage === 'signup');

    function goToPage(nextPage) {
        setError('');
        if (nextPage === 'login' || nextPage === 'signup') {
            setEntryPage(nextPage);
        }
        setPage(nextPage);
    }

    function submitLogin(event) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const identity = fields.get('identity').toLowerCase();
        const account = authenticateDemo(identity, fields.get('password'), users);
        if (account) {
            onLogin(account);
        } else {
            setError('Invalid demo credentials.');
        }
    }

    function submitRegistration(event) {
        event.preventDefault();
        const fields = Object.fromEntries(new FormData(event.currentTarget));
        const result = registerDemo(fields, email, users);
        if (!result.ok) {
            setError(result.error);
            return;
        }
        onRegister(result.user);
    }

    function startDemoRegistration() {
        setEmail(`newplayer${Date.now()}@example.com`);
        goToPage('profile');
    }

    function requestPasswordReset(event) {
        event.preventDefault();
        setError('Demo only — no email was sent.');
    }

    function renderCurrentForm() {
        if (isLogin || page === 'signup') {
            return (
                <>
                    <button className="outline full google" onClick={() => goToPage('google')}><span className="google-g">G</span> {isLogin ? 'Sign in' : 'Sign up'} with Google</button>
                    {isLogin ? (
                        <LoginForm
                            onSubmit={submitLogin}
                            onReset={() => goToPage('reset')}
                            error={error}
                            showPassword={showPassword}
                            togglePassword={() => setShowPassword(previous => !previous)}
                        />
                    ) : (
                        <p className="demo">Continue with simulated Google sign-up. Use fictional details only. New accounts last for this demo session and cannot sign in again after logout.</p>
                    )}
                    <p className="center muted">{isLogin ? 'New here? ' : 'Already registered? '}<button className="link" onClick={() => goToPage(isLogin ? 'signup' : 'login')}>{isLogin ? 'Create an account' : 'Sign in'}</button></p>
                </>
            );
        }
        if (page === 'google') {
            return (
                <>
                    <div className="demo">Google OAuth simulation only. Do not enter real credentials or personal information.</div>
                    <button className="outline full" onClick={() => onLogin(users.find(user => user.id === 1))}>Demo returning player</button>
                    <button className="outline full" onClick={startDemoRegistration}>New Google player →</button>
                    <button className="link" onClick={() => goToPage('login')}>Back</button>
                </>
            );
        }
        if (page === 'profile') {
            return <ProfileSetupForm email={email} error={error} onSubmit={submitRegistration} />;
        }
        return (
            <form onSubmit={requestPasswordReset}>
                <label>Email<input type="email" required /></label>
                <button className="primary full">Request reset link</button>
                <p className="error">{error}</p>
                <button type="button" className="link" onClick={() => goToPage('login')}>Back to login</button>
            </form>
        );
    }

    return (
        <div className={'auth ' + theme}>
            <section className={`auth-art ${usePlatformScene ? 'platform-scene' : 'maze-scene'}`}>
                <AuthArt mode={usePlatformScene ? 'platform' : 'maze'} />
                <div className="auth-copy">
                    <div className="brand"><span>▦</span> PIXEL ARENA</div>
                    <h1>{isLogin ? 'GOOD TO HAVE YOU BACK.' : 'YOUR NEXT ADVENTURE AWAITS.'}</h1>
                    <p>Good games. Great company. Your favorite arena is just one click away.</p>
                </div>
                <div className="scenefoot">● ARENA ONLINE · PRESS START</div>
            </section>
            <section className="auth-side">
                <div className="row">
                    <span className="eye">PLAYER ACCESS</span>
                    <button className="outline" onClick={toggle}>{theme === 'light' ? '☾ Dark' : '☀ Light'}</button>
                </div>
                <div className="auth-form">
                    <div className="eye">{isLogin ? 'CONTINUE GAME' : page === 'profile' ? 'PLAYER SETUP' : 'NEW GAME'}</div>
                    <h2>{pageTitles[page]}</h2>
                    <p className="muted">{page === 'profile' ? 'Complete your profile before entering the lobby.' : 'Your next gaming session is waiting.'}</p>
                    {renderCurrentForm()}
                </div>
                <footer className="muted center">PIXEL ARENA · Made for players</footer>
            </section>
        </div>
    );
}
