import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import {Provider} from "react-redux";
import { BrowserRouter } from "react-router-dom";
import {Store} from './redux/reducers/combine'


ReactDOM.render(
    <Provider store={Store} >
        <React.StrictMode>
            <BrowserRouter>
                {/* <App /> */}
                <h1>Updating</h1> 
            </BrowserRouter>
        </React.StrictMode>
    </Provider>,
  document.getElementById('root')
);
