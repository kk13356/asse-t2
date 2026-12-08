# asse-t

V5 Full 또는 Curated 모델을 선택하고 Reference 이미지를 추가한 뒤,
`Reference 종류`에서 `의상 (Outfit)`을 선택하면 의상을 참고해 생성합니다.
직접 입력한 V5 모델명에도 동일하게 적용됩니다.

의상 Reference는 V5 전용입니다. 이전 모델로 전환하면 선택은 보존되지만,
모델이나 Reference 종류를 변경하기 전까지 생성할 수 없습니다.
V5에서는 Fidelity 입력을 숨기며 기존 저장값은 유지합니다.

공식 NovelAI 요청에는 의상 종류를 `costume`으로, SharedNAI 요청에는
`reference_type: "outfit"`으로 전달합니다.

생성 버튼 위에서 장당·전체 배치의 예상 Anlas와 비용 내역을 확인할 수 있습니다.
크기, Steps, img2img 강도, Reference 수, Vibe 추가 비용을 반영합니다.
연결된 계정의 무료 생성 혜택은 읽기 전용으로 조회하며, 확인되지 않으면
무료 혜택 적용/미적용 범위를 표시합니다. Vibe 인코딩 비용은 배치당 한 번만
더하며 공식 API의 로컬 캐시를 확인합니다. SharedNAI 서버 캐시는 확인할 수
없으므로 인코딩 비용 범위를 표시합니다. 비용을 확인하는 작업은 이미지를
생성하거나 유료 인코딩을 실행하지 않습니다.

가격은 2026-12-08 공개 클라이언트 산식에 따른 예상치입니다. 배치 도중
무료 한도가 소진되거나 서비스의 요금 기준이 바뀌면 실제 차감과 다를 수
있습니다. V2, 알 수 없는 모델, V5 Vibe Transfer에는 임의의 비용을 표시하지
않습니다. 실패 후 재시도로 발생하는 비용은 포함하지 않습니다.

표정·포즈 프리셋 편집의 `저장 파일명 (표정·포즈 부분)`에서 파일명 태그를
설정할 수 있습니다. 기본 프리셋은 `sad`, `smile`, `angry` 등을 자동 지정합니다.
예: `유나_sad.png`, `유나_sad_2.png`, `유나_smile.png`.
동일한 이름이 결과 목록에 있으면 번호를 붙이며, 생성 당시 파일명은 이후
프리셋을 수정해도 유지됩니다. 파일명에 사용할 수 없는 문자는 치환됩니다.
이전 설정·백업에도 기본 태그가 자동 적용되고 사용자 지정 태그는 유지됩니다.

전체 ZIP과 그룹 ZIP 모두 표정별 하위 폴더 없이 이미지를 ZIP 최상위에 담습니다.
ZIP에는 생성 정보를 담은 `generation-info.json`도 포함됩니다.

업데이트할 때는 새 파일 `naming.js`, `cost.js`, `cost-ui.js`를 포함하여
압축 안의 소스 전체를 저장소 최상위에 올려 주세요. `vendor` 폴더는 필요하며,
`tests` 폴더는 사이트 실행에 필요하지 않습니다.

검증: `node --test tests/*.test.mjs` (Node.js 22 이상).

참고: [NovelAI Precise Reference](https://docs.novelai.net/en/image/precisereference/),
[API 필드 설명](https://noveadream.com/help/en/api/nai-parameters/).
