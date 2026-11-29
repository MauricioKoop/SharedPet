import React, { useReducer, useState } from 'react';
import {
  Button,
  FlatList,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { createInitialState, reducer } from './src/store/sharedPetStore';

const TABS = ['Pet', 'Agenda/Feed', 'Alertas', 'Finanças', 'Docs'];

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  const [activeTab, setActiveTab] = useState('Pet');

  const [petName, setPetName] = useState('');
  const [guardiansInput, setGuardiansInput] = useState('tutor-1, tutor-2');

  const [activityType, setActivityType] = useState('Passeio');
  const [activityDate, setActivityDate] = useState('2026-11-28');
  const [activityNotes, setActivityNotes] = useState('');

  const [alertTitle, setAlertTitle] = useState('');
  const [alertDosage, setAlertDosage] = useState('');
  const [alertUrgent, setAlertUrgent] = useState(true);

  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Ração');
  const [expenseDesc, setExpenseDesc] = useState('');

  const [docTitle, setDocTitle] = useState('');

  const handleSaveGuardians = () => {
    const list = guardiansInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    dispatch({ type: 'SET_GUARDIANS', payload: list });
  };

  const totalExpenses = state.expenses.reduce((acc, item) => acc + item.amount, 0);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Shared Pet</Text>
      <Text style={styles.subHeader}>
        Tutor: {state.currentUser.name} | E-mail:{' '}
        {state.currentUser.emailVerified ? 'Verificado' : 'Pendente'}
      </Text>

      {state.lastError ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>Aviso/Bloqueio: {state.lastError}</Text>
        </View>
      ) : null}

      <View style={styles.tabBar}>
        {TABS.map((tab) => (
          <Pressable
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {activeTab === 'Pet' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Cadastro do Pet (RN05)</Text>
            {!state.currentUser.emailVerified && (
              <Button
                title="Validar E-mail do Tutor"
                onPress={() => dispatch({ type: 'VERIFY_EMAIL' })}
              />
            )}
            <TextInput
              style={styles.input}
              placeholder="Nome do pet"
              value={petName}
              onChangeText={setPetName}
            />
            <Button
              title="Salvar Pet"
              onPress={() => {
                dispatch({ type: 'REGISTER_PET', payload: { name: petName } });
                setPetName('');
              }}
            />
            {state.pet && (
              <Text style={styles.info}>Pet ativo: {state.pet.name}</Text>
            )}

            <Text style={[styles.sectionTitle, { marginTop: 16 }]}>
              Tutores Vinculados — 2 a 3 (RN01)
            </Text>
            <TextInput
              style={styles.input}
              placeholder="ex: tutor-1, tutor-2"
              value={guardiansInput}
              onChangeText={setGuardiansInput}
            />
            <Button title="Atualizar Vínculo" onPress={handleSaveGuardians} />
            <Text style={styles.info}>
              Vinculados ({state.guardianIds.length}): {state.guardianIds.join(', ')}
            </Text>
          </View>
        )}

        {activeTab === 'Agenda/Feed' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Períodos de Guarda</Text>
            {state.schedules.map((s) => (
              <Text key={s.id} style={styles.item}>
                • {s.tutorId}: {s.startDate} até {s.endDate}
              </Text>
            ))}

            <Text style={[styles.sectionTitle, { marginTop: 14 }]}>
              Registrar Atividade Diária (RN02)
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Tipo (Passeio, Alimentação...)"
              value={activityType}
              onChangeText={setActivityType}
            />
            <TextInput
              style={styles.input}
              placeholder="Data (YYYY-MM-DD)"
              value={activityDate}
              onChangeText={setActivityDate}
            />
            <TextInput
              style={styles.input}
              placeholder="Observações"
              value={activityNotes}
              onChangeText={setActivityNotes}
            />
            <Button
              title="Registrar Atividade"
              onPress={() => {
                dispatch({
                  type: 'ADD_ACTIVITY',
                  payload: {
                    type: activityType,
                    date: activityDate,
                    notes: activityNotes,
                  },
                });
                setActivityNotes('');
              }}
            />

            <FlatList
              scrollEnabled={false}
              data={state.activities}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Text style={styles.item}>
                  [{item.date}] {item.type}: {item.notes}
                </Text>
              )}
            />
          </View>
        )}

        {activeTab === 'Alertas' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Alertas de Medicação (RN03)</Text>
            <TextInput
              style={styles.input}
              placeholder="Título do alerta / medicamento"
              value={alertTitle}
              onChangeText={setAlertTitle}
            />
            <TextInput
              style={styles.input}
              placeholder="Dosagem / horário"
              value={alertDosage}
              onChangeText={setAlertDosage}
            />
            <Button
              title={`Urgente: ${alertUrgent ? 'SIM (exige aceite)' : 'NÃO'}`}
              onPress={() => setAlertUrgent((prev) => !prev)}
            />
            <View style={{ height: 8 }} />
            <Button
              title="Criar Alerta"
              onPress={() => {
                dispatch({
                  type: 'ADD_ALERT',
                  payload: {
                    title: alertTitle,
                    dosage: alertDosage,
                    isUrgent: alertUrgent,
                    recipientId: 'tutor-2',
                  },
                });
                setAlertTitle('');
                setAlertDosage('');
              }}
            />

            {state.alerts.map((al) => (
              <View key={al.id} style={styles.rowItem}>
                <Text style={styles.item}>
                  {al.title} ({al.dosage}) —{' '}
                  {al.acknowledged ? 'Confirmado' : 'Pendente'}
                </Text>
                {al.requiresAck && !al.acknowledged && (
                  <Button
                    title="Confirmar Recebimento"
                    onPress={() =>
                      dispatch({
                        type: 'ACK_ALERT',
                        payload: { alertId: al.id, tutorId: state.currentUser.id },
                      })
                    }
                  />
                )}
              </View>
            ))}
          </View>
        )}

        {activeTab === 'Finanças' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Despesas (RN04) — Total: R$ {totalExpenses.toFixed(2)}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Valor (ex: 85.50)"
              keyboardType="numeric"
              value={expenseAmount}
              onChangeText={setExpenseAmount}
            />
            <TextInput
              style={styles.input}
              placeholder="Categoria (Ração, Veterinário, Acessório, Medicamento, Outros)"
              value={expenseCategory}
              onChangeText={setExpenseCategory}
            />
            <TextInput
              style={styles.input}
              placeholder="Descrição / comprovante"
              value={expenseDesc}
              onChangeText={setExpenseDesc}
            />
            <Button
              title="Adicionar Despesa"
              onPress={() => {
                dispatch({
                  type: 'ADD_EXPENSE',
                  payload: {
                    amount: expenseAmount,
                    category: expenseCategory,
                    description: expenseDesc,
                    date: '2026-11-28',
                  },
                });
                setExpenseAmount('');
                setExpenseDesc('');
              }}
            />

            {state.expenses.map((exp) => (
              <Text key={exp.id} style={styles.item}>
                • {exp.category}: R$ {exp.amount.toFixed(2)} — {exp.description}
              </Text>
            ))}
          </View>
        )}

        {activeTab === 'Docs' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Carteira / Receitas / Exames</Text>
            <TextInput
              style={styles.input}
              placeholder="Título do documento (ex: Vacina V10)"
              value={docTitle}
              onChangeText={setDocTitle}
            />
            <Button
              title="Salvar Registro de Documento"
              onPress={() => {
                if (!docTitle.trim()) return;
                dispatch({
                  type: 'ADD_DOCUMENT',
                  payload: { title: docTitle.trim() },
                });
                setDocTitle('');
              }}
            />
            {state.documents.map((d) => (
              <Text key={d.id} style={styles.item}>
                • {d.title} ({d.category})
              </Text>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  header: { fontSize: 22, fontWeight: '700', paddingHorizontal: 16, paddingTop: 12 },
  subHeader: { fontSize: 12, color: '#4b5563', paddingHorizontal: 16, marginBottom: 8 },
  errorBox: {
    backgroundColor: '#fee2e2',
    marginHorizontal: 16,
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  errorText: { color: '#991b1b', fontWeight: '600', fontSize: 12 },
  tabBar: { flexDirection: 'row', paddingHorizontal: 12, gap: 6, marginBottom: 8 },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 6,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: '#1d4ed8' },
  tabText: { fontSize: 11, fontWeight: '600', color: '#111827' },
  tabTextActive: { color: '#ffffff' },
  content: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 8,
    gap: 8,
    elevation: 1,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  info: { fontSize: 13, color: '#1f2937', marginTop: 4 },
  item: { fontSize: 13, color: '#374151', paddingVertical: 2 },
  rowItem: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 8,
    marginTop: 6,
    gap: 4,
  },
});