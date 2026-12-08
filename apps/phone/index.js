/**
 * @format
 * 手势库需要在应用入口最前面引入，保证原生手势系统先完成初始化。
 */
import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
