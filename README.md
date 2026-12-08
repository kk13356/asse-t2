# asse-t

V5 Full 또는 Curated 모델을 선택하고 Reference 이미지를 추가한 뒤,
`Reference 종류`에서 `의상 (Outfit)`을 선택하면 의상을 참고해 생성합니다.
직접 입력한 V5 모델명에도 동일하게 적용됩니다.

의상 Reference는 V5 전용입니다. 이전 모델로 전환하면 선택은 보존되지만,
모델이나 Reference 종류를 변경하기 전까지 생성할 수 없습니다.
V5에서는 Fidelity 입력을 숨기며 기존 저장값은 유지합니다.

공식 NovelAI 요청에는 의상 종류를 `costume`으로, SharedNAI 요청에는
`reference_type: "outfit"`으로 전달합니다.

검증: `node --test tests/reference.test.mjs` (Node.js 22 이상).

참고: [NovelAI Precise Reference](https://docs.novelai.net/en/image/precisereference/),
[API 필드 설명](https://noveadream.com/help/en/api/nai-parameters/).
