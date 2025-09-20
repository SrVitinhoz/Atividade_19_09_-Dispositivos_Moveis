import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";


export default function App() {
  // campos
  const [nome, setNome] = useState("");
  const [nascimento, setNascimento] = useState("");
  const [cpf, setCpf] = useState("");
  const [telefoneFixo, setTelefoneFixo] = useState("");
  const [celular, setCelular] = useState("");
  const [cep, setCep] = useState("");
  const [rua, setRua] = useState("");
  const [numero, setNumero] = useState("");
  const [complemento, setComplemento] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [nomePai, setNomePai] = useState("");
  const [nomeMae, setNomeMae] = useState("");

  // erros
  const [erros, setErros] = useState({});

  const [idade, setIdade] = useState(null);
  const [mostrarPais, setMostrarPais] = useState(false);

  //remove non-digits
  const apenasDigitos = (s) => s.replace(/\D/g, "");

  // FORMATAÇÕES 
  const formatCPF = (text) => {
    const d = apenasDigitos(text).slice(0, 11);
    let out = d;
    if (d.length > 9) out = `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
    else if (d.length > 6) out = `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6)}`;
    else if (d.length > 3) out = `${d.slice(0,3)}.${d.slice(3)}`;
    return out;
  };

  const formatTelefoneFixo = (text) => {
    const d = apenasDigitos(text).slice(0, 10); // 2+4+4 = 10
    if (d.length <= 2) return d;
    if (d.length <= 6) return `(${d.slice(0,2)}) ${d.slice(2)}`;
    return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`;
  };

  const formatCelular = (text) => {
    const d = apenasDigitos(text).slice(0, 11); // 2+5+4 =11
    if (d.length <= 2) return d;
    if (d.length <= 7) return `(${d.slice(0,2)}) ${d.slice(2)}`;
    return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`;
  };

  const formatCEP = (text) => {
    const d = apenasDigitos(text).slice(0, 8);
    if (d.length <= 5) return d;
    return `${d.slice(0,5)}-${d.slice(5)}`;
  };

  const formatNascimento = (text) => {
    const d = apenasDigitos(text).slice(0, 8);
    if (d.length <= 2) return d;
    if (d.length <= 4) return `${d.slice(0,2)}/${d.slice(2)}`;
    return `${d.slice(0,2)}/${d.slice(2,4)}/${d.slice(4)}`;
  };

  // VALIDAÇÕES individuais
  const validarNome = (value) => {
    const trimmed = value.trim();

    // precisa ter pelo menos 2 palavras com letras
    const partes = trimmed.split(/\s+/).filter(Boolean);
    if (partes.length < 2) return "Digite nome e sobrenome.";

    //checar se apenas letras (aceitar acentos)
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿ\s'-]+$/.test(trimmed)) return "Nome contém caracteres inválidos.";
    return "";
  };

  const validarNascimento = (value) => {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return "Use o formato DD/MM/AAAA.";
    const [dd, mm, aaaa] = value.split("/").map(Number);
    const date = new Date(aaaa, mm - 1, dd);
    if (date.getFullYear() !== aaaa || date.getMonth() !== mm - 1 || date.getDate() !== dd) return "Data inválida.";
    const hoje = new Date();
    if (date > hoje) return "Data no futuro.";
    return "";
  };

  const validarCPF = (value) => {
    const d = apenasDigitos(value);
    if (d.length !== 11) return "CPF deve ter 11 dígitos.";
    if (/^(\d)\1+$/.test(d)) return "CPF inválido.";
    const validarDig = (nums) => {
      const arr = nums.split("").map(Number);
      const calc = (t) => {
        let s = 0;
        for (let i = 0; i < t; i++) s += arr[i] * (t + 1 - i);
        const r = (s * 10) % 11;
        return r === 10 ? 0 : r;
      };
      return calc(9) === arr[9] && calc(10) === arr[10];
    };
    if (!validarDig(d)) return "CPF inválido.";
    return "";
  };

  const validarTelefoneFixo = (value) => {
    //10 dígitos
    const d = apenasDigitos(value);
    if (d.length === 0) return "";
    if (!/^\d{10}$/.test(d)) return "Telefone fixo formato: (00) 0000-0000.";
    return "";
  };

  const validarCelular = (value) => {
    // 11 dígitos
    const d = apenasDigitos(value);
    if (d.length === 0) return "";
    if (!/^\d{11}$/.test(d)) return "Celular formato: (00) 00000-0000.";
    return "";
  };

  const validarCEP = (value) => {
    const d = apenasDigitos(value);
    if (d.length === 0) return "";
    if (!/^\d{8}$/.test(d)) return "CEP formato: 12345-678.";
    return "";
  };

  const validarEmail = (value) => {
    if (value.trim().length === 0) return "Email obrigatório.";
 
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(value)) return "Email inválido.";
    return "";
  };

  const validarSenha = (value) => {
    if (value.length < 8) return "Senha mínimo 8 caracteres.";
    return "";
  };

  const validarConfirmarSenha = (value, senhaAtual) => {
    if (value !== senhaAtual) return "As senhas não conferem.";
    return "";
  };

  const validarNomeResponsavel = (value) => {
    if (!value || value.trim() === "") return "Campo obrigatório para menores de 18 anos.";
    return "";
  };

  // função para calcular idade a partir DD/MM/AAAA
  const calcularIdade = (dataStr) => {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dataStr)) return null;
    const [dd, mm, aaaa] = dataStr.split("/").map(Number);
    const nasc = new Date(aaaa, mm - 1, dd);
    if (isNaN(nasc)) return null;
    const hoje = new Date();
    let idadeCalc = hoje.getFullYear() - nasc.getFullYear();
    const m = hoje.getMonth() - nasc.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idadeCalc--;
    return idadeCalc;
  };


  useEffect(() => {
    // calcular idade ao mudar nascimento
    const novaIdade = calcularIdade(nascimento);
    setIdade(novaIdade);
    setMostrarPais(novaIdade !== null && novaIdade < 18);

    // atualizar erros de campos relacionados
    setErros((prev) => ({
      ...prev,
      nome: validarNome(nome),
      nascimento: validarNascimento(nascimento),
      cpf: cpf ? validarCPF(cpf) : "CPF obrigatório.",
      telefoneFixo: validarTelefoneFixo(telefoneFixo),
      celular: validarCelular(celular),
      cep: validarCEP(cep),
      email: email ? validarEmail(email) : "Email obrigatório.",
      senha: validarSenha(senha),
      confirmarSenha: validarConfirmarSenha(confirmarSenha, senha),
      // pai e mãe só se menor
      nomePai: mostrarPais ? validarNomeResponsavel(nomePai) : "",
      nomeMae: mostrarPais ? validarNomeResponsavel(nomeMae) : "",
    }));
  }, [nome, nascimento, cpf, telefoneFixo, celular, cep, email, senha, confirmarSenha, nomePai, nomeMae]);

  // Função chamada ao pressionar Enviar
  const handleEnviar = () => {
    // recalcule tudo (defensivo)
    const novoErros = {
      nome: validarNome(nome),
      nascimento: validarNascimento(nascimento),
      cpf: cpf ? validarCPF(cpf) : "CPF obrigatório.",
      telefoneFixo: validarTelefoneFixo(telefoneFixo),
      celular: validarCelular(celular),
      cep: validarCEP(cep),
      email: email ? validarEmail(email) : "Email obrigatório.",
      senha: validarSenha(senha),
      confirmarSenha: validarConfirmarSenha(confirmarSenha, senha),
      nomePai: mostrarPais ? validarNomeResponsavel(nomePai) : "",
      nomeMae: mostrarPais ? validarNomeResponsavel(nomeMae) : "",
    };
    setErros(novoErros);

    // verificar se existem erros (mensagens não vazias)
    const temErro = Object.values(novoErros).some((v) => v && v.length > 0);
    if (temErro) {
      Alert.alert("Erro", "Por favor, corrija os erros antes de enviar.");
      return;
    }

    // sucesso
    Alert.alert("Sucesso", "Formulário enviado!");
  };

  // Handlers que formatam à medida que o usuário digita
  const handleCpfChange = (text) => setCpf(formatCPF(text));
  const handleTelefoneFixoChange = (text) => setTelefoneFixo(formatTelefoneFixo(text));
  const handleCelularChange = (text) => setCelular(formatCelular(text));
  const handleCepChange = (text) => setCep(formatCEP(text));
  const handleNascimentoChange = (text) => setNascimento(formatNascimento(text));

  const campoStyle = (campo) => [
    styles.input,
    erros[campo] && erros[campo].length > 0 ? styles.inputErro : null,
  ];

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.titulo}>Formulário</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Nome Completo</Text>
            <TextInput
              value={nome}
              onChangeText={setNome}
              placeholder="Nome e sobrenome"
              style={campoStyle("nome")}
              autoCapitalize="words"
            />
            {erros.nome ? <Text style={styles.erro}>{erros.nome}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Data de Nascimento</Text>
            <TextInput
              value={nascimento}
              onChangeText={handleNascimentoChange}
              placeholder="DD/MM/AAAA"
              style={campoStyle("nascimento")}
              keyboardType="numeric"
            />
            {erros.nascimento ? <Text style={styles.erro}>{erros.nascimento}</Text> : null}
            {idade !== null ? <Text style={styles.info}>Idade: {idade} anos</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>CPF</Text>
            <TextInput
              value={cpf}
              onChangeText={handleCpfChange}
              placeholder="000.000.000-00"
              style={campoStyle("cpf")}
              keyboardType="numeric"
            />
            {erros.cpf ? <Text style={styles.erro}>{erros.cpf}</Text> : null}
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.label}>Telefone Fixo</Text>
              <TextInput
                value={telefoneFixo}
                onChangeText={handleTelefoneFixoChange}
                placeholder="(11) 2345-6789"
                style={campoStyle("telefoneFixo")}
                keyboardType="phone-pad"
              />
              {erros.telefoneFixo ? <Text style={styles.erro}>{erros.telefoneFixo}</Text> : null}
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Celular</Text>
              <TextInput
                value={celular}
                onChangeText={handleCelularChange}
                placeholder="(11) 91234-5678"
                style={campoStyle("celular")}
                keyboardType="phone-pad"
              />
              {erros.celular ? <Text style={styles.erro}>{erros.celular}</Text> : null}
            </View>
          </View>

          <Text style={[styles.subtitulo, { marginTop: 8 }]}>Endereço</Text>

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.label}>CEP</Text>
              <TextInput value={cep} onChangeText={handleCepChange} placeholder="12345-678" style={campoStyle("cep")} keyboardType="numeric" />
              {erros.cep ? <Text style={styles.erro}>{erros.cep}</Text> : null}
            </View>

            <View style={{ flex: 2 }}>
              <Text style={styles.label}>Rua</Text>
              <TextInput value={rua} onChangeText={setRua} placeholder="Rua" style={styles.input} />
            </View>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.label}>Número</Text>
              <TextInput value={numero} onChangeText={setNumero} placeholder="Número" style={styles.input} keyboardType="numeric" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Complemento</Text>
              <TextInput value={complemento} onChangeText={setComplemento} placeholder="Complemento" style={styles.input} />
            </View>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 2, marginRight: 8 }}>
              <Text style={styles.label}>Cidade</Text>
              <TextInput value={cidade} onChangeText={setCidade} placeholder="Cidade" style={styles.input} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Estado</Text>
              <TextInput value={estado} onChangeText={setEstado} placeholder="UF" style={styles.input} maxLength={2} autoCapitalize="characters" />
            </View>
          </View>

          <Text style={[styles.subtitulo, { marginTop: 8 }]}>Conta</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput value={email} onChangeText={setEmail} placeholder="usuario@dominio.com" style={campoStyle("email")} keyboardType="email-address" autoCapitalize="none" />
            {erros.email ? <Text style={styles.erro}>{erros.email}</Text> : null}
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.label}>Senha</Text>
              <TextInput value={senha} onChangeText={setSenha} placeholder="Senha" style={campoStyle("senha")} secureTextEntry />
              {erros.senha ? <Text style={styles.erro}>{erros.senha}</Text> : null}
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Confirmar Senha</Text>
              <TextInput value={confirmarSenha} onChangeText={setConfirmarSenha} placeholder="Confirmar" style={campoStyle("confirmarSenha")} secureTextEntry />
              {erros.confirmarSenha ? <Text style={styles.erro}>{erros.confirmarSenha}</Text> : null}
            </View>
          </View>

          {mostrarPais && (
            <>
              <Text style={[styles.subtitulo, { marginTop: 8 }]}>Responsáveis (menor de 18 anos)</Text>

              <View style={styles.field}>
                <Text style={styles.label}>Nome do Pai</Text>
                <TextInput value={nomePai} onChangeText={setNomePai} placeholder="Nome do pai" style={campoStyle("nomePai")} />
                {erros.nomePai ? <Text style={styles.erro}>{erros.nomePai}</Text> : null}
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Nome da Mãe</Text>
                <TextInput value={nomeMae} onChangeText={setNomeMae} placeholder="Nome da mãe" style={campoStyle("nomeMae")} />
                {erros.nomeMae ? <Text style={styles.erro}>{erros.nomeMae}</Text> : null}
              </View>
            </>
          )}

          <TouchableOpacity style={styles.button} onPress={handleEnviar}>
            <Text style={styles.buttonText}>Enviar</Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Estilos básicos
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f6f6f6" },
  scroll: { padding: 16, paddingBottom: 40 },
  titulo: { fontSize: 26, fontWeight: "700", marginBottom: 12, textAlign: "center" },
  subtitulo: { fontSize: 16, fontWeight: "600", marginBottom: 6 },
  field: { marginBottom: 12 },
  label: { fontSize: 14, marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 14 : 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  inputErro: {
    borderColor: "#e53935",
  },
  erro: { color: "#e53935", marginTop: 6 },
  info: { color: "#666", marginTop: 6 },
  row: { flexDirection: "row", alignItems: "flex-start", marginBottom: 12 },
  button: {
    backgroundColor: "#1976d2",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 6,
  },
  buttonText: { color: "#fff", fontWeight: "700" },
});
