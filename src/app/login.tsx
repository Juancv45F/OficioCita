import {router} from "expo-router";
import { useState } from "react";
import {
    Alert,
    Pressable,
    Text,
    TextInput, 
    View,
} from "react-native";

export default function LoginScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    function handleLogin() {
        if (!email.trim() || !password) {
            Alert.alert("Datos Imcompletos", "Escribe tu correo y contraseña incorrectos")
            return;
        }
        router.replace("/");

    }


}