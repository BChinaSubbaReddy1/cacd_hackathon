import React, { Component } from 'react';
import '../styles/Login.css';
import { callApi, setSession } from '../services/api';

// Keep this for reference, but don't pass it into callApi
export const BASEURL = 'http://localhost:8080';

class LoginComponent extends Component {
  constructor() {
    super();
    this.state = {
      username: '',
      password: '',
      email: '',
      role: '',
      fullname: '',
      signUpPassword: '',
      confirmPassword: '',
      errorMessage: '',
      isSignUp: false,
      submittedData: null,
    };
  }

  handleInputChange = (event) => {
    const { id, value } = event.target;
    this.setState({ [id]: value });
  };

  forgotPassword = () => {
    const { username } = this.state;
    if (!username) {
      this.setState({ errorMessage: 'Please enter your username' });
      return;
    }
    // RECTIFIED: Removed BASEURL because callApi prepends it automatically
    const url = `/users/forgotpassword/${username}`;
    callApi('GET', url, '', this.forgotPasswordResponse);
  };

  forgotPasswordResponse = (res) => {
    const data = res.split('::');
    if (data[0] === '200') {
      this.setState({ errorMessage: '' });
      alert(data[1]);
    } else {
      this.setState({ errorMessage: data[1] });
    }
  };

  signIn = async () => {
    const { username, password } = this.state;
    if (!username || !password) {
      this.setState({ errorMessage: 'Please fill in both fields' });
      return;
    }

    // pass a plain object; callApi will stringify it
    const payload = {
      email: username,
      password: password,
    };

    // callApi now returns a promise with {status, success, data}
    const res = await callApi('POST', '/users/signin', payload);
    this.signInResponse(res);
  };

  signInResponse = (res) => {
    // res is the object returned by callApi
    console.log('Signin Response:', res);

    const { status, success, data } = res;
    let statusCode = status;
    let token = '';
    let fullname = this.state.username;
    let errorMsg = '';

    if (success) {
      // backend should return an object with token/fullname
      if (typeof data === 'object') {
        token = data.token || '';
        fullname = data.fullname || fullname;
      } else if (typeof data === 'string') {
        // still handle legacy string format
        const parts = data.split('::');
        token = parts[1] || '';
      }
    } else {
      errorMsg = (typeof data === 'string' ? data : JSON.stringify(data)) || 'Login failed';
    }

    if (statusCode === 200 || statusCode === '200') {
      setSession('csrid', token, 1);
      this.props.onLogin({
        username: this.state.username,
        fullname: fullname,
        token: token,
      });
      this.setState({ errorMessage: '', submittedData: null });
    } else {
      this.setState({ errorMessage: errorMsg || 'Login failed' });
    }
  };

  userRegistration = async () => {
    const { fullname, email, role, signUpPassword, confirmPassword } = this.state;
    if (!fullname || !email || !role || !signUpPassword || !confirmPassword) {
      this.setState({ errorMessage: 'Please fill all fields' });
      return;
    }

    if (signUpPassword !== confirmPassword) {
      this.setState({ errorMessage: 'Passwords do not match' });
      return;
    }

    const payload = {
      fullname: fullname,
      email: email,
      role: role,
      password: signUpPassword,
    };

    const res = await callApi('POST', '/users/signup', payload);
    this.getResponse(res);
  };

  getResponse = (res) => {
    console.log('Signup Response:', res);
    const { status, success, data } = res;
    if (status === 200 || status === '200') {
      alert(typeof data === 'string' ? data : JSON.stringify(data));
      this.setState({
        errorMessage: '',
        isSignUp: false,
      });
    } else {
      let msg = '';
      if (typeof data === 'string') msg = data;
      else if (data && data.message) msg = data.message;
      this.setState({ errorMessage: msg || 'Signup failed' });
    }
  };

  toggleSignUp = () => {
    this.setState((prevState) => ({
      isSignUp: !prevState.isSignUp,
      errorMessage: '',
      submittedData: null,
    }));
  };

  render() {
    const {
      isSignUp,
      username,
      password,
      fullname,
      email,
      role,
      signUpPassword,
      confirmPassword,
      errorMessage,
    } = this.state;

    return (
      <div className="container">
        <div className="header-content">
          <h1>Intelligent Exploit & Patch Management Platform</h1>
          <h2>
            Connecting vulnerabilities to real-world exploits,<br />
            prioritizing patches based on risk and attack likelihood.
          </h2>
        </div>

        <div className="login-box">
          <div className="popup-header">{isSignUp ? 'Create New Account' : 'Login'}</div>

          {!isSignUp ? (
            <>
              <label>Email Address*</label>
              <input type="text" id="username" value={username} onChange={this.handleInputChange} placeholder="user@example.com" />
              <label>Password*</label>
              <input type="password" id="password" value={password} onChange={this.handleInputChange} />
              <div className="forgotpassword">
                <span onClick={this.forgotPassword}>Forgot Password?</span>
              </div>
              <button className="login-btn" onClick={this.signIn}>Sign In</button>
              {errorMessage && <div className="error-message">{errorMessage}</div>}
              <div className="toggle-signup">
                Don't have an account? <span onClick={this.toggleSignUp}>Sign Up Now</span>
              </div>
            </>
          ) : (
            <>
              <label>Full Name</label>
              <input type="text" id="fullname" value={fullname} onChange={this.handleInputChange} />
              <label>Email</label>
              <input type="email" id="email" value={email} onChange={this.handleInputChange} />
              <label>Role</label>
              <select id="role" value={role} onChange={this.handleInputChange}>
                <option value="">Select Role</option>
                <option value="cyber_analyst">Cyber Security Analyst</option>
                <option value="penetration_tester">Penetration Tester</option>
                <option value="soc_analyst">SOC Analyst</option>
                <option value="security_engineer">Security Engineer</option>
              </select>
              <label>Password*</label>
              <input type="password" id="signUpPassword" value={signUpPassword} onChange={this.handleInputChange} />
              <label>Confirm Password*</label>
              <input type="password" id="confirmPassword" value={confirmPassword} onChange={this.handleInputChange} />
              <button className="login-btn" onClick={this.userRegistration}>Register</button>
              {errorMessage && <div className="error-message">{errorMessage}</div>}
              <div className="toggle-signup">
                Already have an account? <span onClick={this.toggleSignUp}>Sign In</span>
              </div>
            </>
          )}
        </div>

        <div id="footer">
          <div className="copyrighttext">© 2026 Intelligent Exploit & Patch Management Platform. All rights reserved.</div>
        </div>
      </div>
    );
  }
}

export default LoginComponent;