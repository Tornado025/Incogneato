import { MaterialIcons } from "@expo/vector-icons"
import { CameraCapturedPicture, CameraView, useCameraPermissions } from "expo-camera"
import { useCallback, useMemo, useRef, useState } from "react"
import { StyleSheet, TouchableOpacity, View } from "react-native"
import { Gesture, GestureDetector } from "react-native-gesture-handler"
import { PrimaryButton, PrimaryButtonText } from "./styles/button"
import { Column, RowSpaceBetween } from "./styles/layouts"
import { BaseText } from "./styles/typography"

const GridLines = () => {
	return (
		<View
			style={{
				position: "absolute",
				top: 0,
				left: 0,
				right: 0,
				bottom: 80,
				justifyContent: "center",
				alignItems: "center",
			}}
		>
			{/* Vertical lines */}
			<View
				style={{
					position: "absolute",
					left: "33.33%",
					top: 0,
					bottom: 0,
					width: 1,
					backgroundColor: "rgba(255, 255, 255, 0.3)",
				}}
			/>
			<View
				style={{
					position: "absolute",
					left: "66.66%",
					top: 0,
					bottom: 0,
					width: 1,
					backgroundColor: "rgba(255, 255, 255, 0.3)",
				}}
			/>
			{/* Horizontal lines */}
			<View
				style={{
					position: "absolute",
					top: "33.33%",
					left: 0,
					right: 0,
					height: 1,
					backgroundColor: "rgba(255, 255, 255, 0.3)",
				}}
			/>
			<View
				style={{
					position: "absolute",
					top: "66.66%",
					left: 0,
					right: 0,
					height: 1,
					backgroundColor: "rgba(255, 255, 255, 0.3)",
				}}
			/>
		</View>
	)
}

export default function FoodCamera({
	visible = true,
	onCapture,
	onCancel,
}: {
	visible: boolean
	onCapture: (photo: CameraCapturedPicture) => void
	onCancel: () => void
}) {
	const [facing, setFacing] = useState<"front" | "back">("back")
	const [flash, setFlash] = useState(false)
	const [zoom, setZoom] = useState(0)
	const baseZoom = useRef(0)
	const cameraRef = useRef<CameraView>(null)
	const [permission, requestPermission] = useCameraPermissions()

	const onPinchUpdate = useCallback((event: any) => {
		const newZoom = Math.max(
			0,
			Math.min(1, baseZoom.current + (event.scale - 1) * 0.5)
		)
		setZoom(newZoom)
	}, [])

	const onPinchBegin = useCallback(() => {
		baseZoom.current = zoom
	}, [zoom])

	const onPinchEnd = useCallback(() => {
		baseZoom.current = zoom
	}, [zoom])

	const pinchGesture = useMemo(
		() =>
			Gesture.Pinch()
				.onBegin(onPinchBegin)
				.onUpdate(onPinchUpdate)
				.onEnd(onPinchEnd)
				.runOnJS(true),
		[onPinchBegin, onPinchUpdate, onPinchEnd]
	)

	const takePicture = async () => {
		if (cameraRef.current) {
			const photo = await cameraRef.current.takePictureAsync({
				base64: true,
			})
			onCapture(photo)
		}
	}

	if (!visible) return null

	if (!permission?.granted) {
		return (
			<Column style={{ marginVertical: 16, gap: 16, padding: 16 }}>
				<BaseText>Camera permission is required to take food photos</BaseText>
				<PrimaryButton onPress={requestPermission}>
					<PrimaryButtonText>Grant Permission</PrimaryButtonText>
				</PrimaryButton>
			</Column>
		)
	}

	return (
		<View
			style={{
				flex: 1,
				backgroundColor: "black",
				position: "absolute",
				top: 0,
				bottom: 0,
				left: 0,
				right: 0,
				zIndex: 9999,
			}}
		>
			<GestureDetector gesture={pinchGesture}>
				<View style={StyleSheet.absoluteFill}>
					<CameraView
						ref={cameraRef}
						enableTorch={flash}
						facing={facing}
						zoom={zoom}
						style={StyleSheet.absoluteFill}
					/>
					<GridLines />
					<RowSpaceBetween
						style={{
							position: "absolute",
							zIndex: 5,
							bottom: 0,
							width: "100%",
							paddingHorizontal: 16,
							paddingBottom: 36,
							paddingTop: 16,
							backgroundColor: "rgba(0,0,0,0.3)",
							justifyContent: "space-around",
						}}
					>
						<TouchableOpacity
							style={{ padding: 16 }}
							onPress={() => {
								setFacing(facing === "back" ? "front" : "back")
							}}
						>
							<MaterialIcons name="flip-camera-ios" size={28} color="white" />
						</TouchableOpacity>
						<TouchableOpacity style={{ padding: 16 }} onPress={takePicture}>
							<View
								style={{
									width: 70,
									height: 70,
									borderRadius: 35,
									backgroundColor: "white",
									borderWidth: 4,
									borderColor: "rgba(255,255,255,0.5)",
								}}
							/>
						</TouchableOpacity>
						<TouchableOpacity
							style={{ padding: 16 }}
							onPress={() => {
								setFlash(!flash)
							}}
						>
							<MaterialIcons
								name={flash ? "flash-on" : "flash-off"}
								size={28}
								color="white"
							/>
						</TouchableOpacity>
						<TouchableOpacity style={{ padding: 16 }} onPress={onCancel}>
							<MaterialIcons name="close" size={28} color="white" />
						</TouchableOpacity>
					</RowSpaceBetween>
				</View>
			</GestureDetector>
		</View>
	)
}
