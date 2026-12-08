/**
 * 手表端 JS 入口（Wear OS 专用）。
 *
 * 注意：注册名必须与 MainActivity.getMainComponentName() 完全一致。
 * 手机端和手表端是两个独立 bundle，组件名相同不会互相影响，
 * 但 Metro 必须通过独立端口（8082）和独立入口（index.wear.js）区分。
 */
import {AppRegistry} from 'react-native';
import App from './App';

AppRegistry.registerComponent('SmartWing', () => App);
