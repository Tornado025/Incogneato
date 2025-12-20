import { MaterialIcons } from "@expo/vector-icons"
import DateTimePicker from "@react-native-community/datetimepicker"
import { useState } from "react"
import { Platform, TouchableOpacity } from "react-native"
import styled, { useTheme } from "styled-components/native"
import { Column, Row } from "./styles/layouts"
import { ModalWithContent } from "./styles/modal"
import { BoldText } from "./styles/typography"

const DateSelectorContainer = styled(Row)`
	align-items: center;
	justify-content: space-between;
	padding: 12px 0;
	width: 100%;
`

const DateButton = styled.TouchableOpacity`
	padding: 8px;
`

const DateText = styled(BoldText)`
	font-size: 18px;
	text-align: center;
	flex: 1;
`

interface DateSelectorProps {
	date: Date
	setDate: (date: Date) => void
}

export default function DateSelector({ date, setDate }: DateSelectorProps) {
	const theme = useTheme()
	const [showPicker, setShowPicker] = useState(false)

	const formatDate = (date: Date) => {
		return date.toLocaleDateString("en-US", {
			weekday: "short",
			month: "short",
			day: "numeric",
			year: "numeric",
		})
	}

	const goToPreviousDay = () => {
		const newDate = new Date(date)
		newDate.setDate(newDate.getDate() - 1)
		setDate(newDate)
	}

	const goToNextDay = () => {
		const newDate = new Date(date)
		newDate.setDate(newDate.getDate() + 1)
		setDate(newDate)
	}

	const isToday = () => {
		const today = new Date()
		today.setHours(0, 0, 0, 0)
		const selectedDay = new Date(date)
		selectedDay.setHours(0, 0, 0, 0)
		return selectedDay.getTime() === today.getTime()
	}

	const handleDateChange = (event: any, selectedDate?: Date) => {
		setShowPicker(false)
		if (selectedDate) {
			setDate(selectedDate)
		}
	}

	const openDatePicker = () => {
		setShowPicker(true)
	}

	const closeDatePicker = () => {
		setShowPicker(false)
	}

	return (
		<>
			<DateSelectorContainer>
				<DateButton onPress={goToPreviousDay}>
					<MaterialIcons name="chevron-left" size={32} color={theme.colors.primary} />
				</DateButton>

				<TouchableOpacity onPress={openDatePicker} style={{ flex: 1 }}>
					<Column>
						<DateText>{formatDate(date)}</DateText>
					</Column>
				</TouchableOpacity>

				<DateButton onPress={goToNextDay} disabled={isToday()}>
					<MaterialIcons
						name="chevron-right"
						size={32}
						color={isToday() ? theme.colors.disabledText : theme.colors.primary}
					/>
				</DateButton>
			</DateSelectorContainer>

			<ModalWithContent visible={showPicker} onClose={closeDatePicker}>
				<Column style={{ alignItems: "center", gap: 16 }}>
					<DateTimePicker
						value={date}
						mode="date"
						display={Platform.OS === "ios" ? "spinner" : "default"}
						onChange={handleDateChange}
						maximumDate={new Date()}
					/>
				</Column>
			</ModalWithContent>
		</>
	)
}
