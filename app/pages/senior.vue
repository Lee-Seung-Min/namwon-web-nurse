<template>
  <div class="senior-set">
    <!-- 검색 영역 -->
    <div class="search-set">
      <div class="input-set">
        <label>이름</label>
        <input v-model="searchForm.searchName" type="text" placeholder="이름 검색" />
      </div>
      <div class="select-set">
        <label>읍면동</label>
        <select v-model="searchForm.cdtlCode">
          <option value="">전체</option>
          <option v-for="town in townList" :key="town.code" :value="town.code">
            {{ town.name }}
          </option>
        </select>
      </div>
      <div class="select-set">
        <label>경로당</label>
        <select v-model="searchForm.centerId">
          <option :value="undefined">전체</option>
          <option v-for="center in filteredCenterList" :key="center.id" :value="center.id">
            {{ center.name }}
          </option>
        </select>
      </div>
      <div class="select-set">
        <label>정렬기준</label>
        <select v-model="searchForm.sortType">
          <option value="nameAsc">이름순</option>
          <option value="birthDesc">생년월일순</option>
        </select>
      </div>
    </div>
    <div class="button-set">
      <button class="btn-white btn-lg" @click="resetSearch">초기화</button>
      <button class="btn-lg" @click="handleSearch">검색</button>
    </div>

    <!-- 어르신 목록 -->
    <div class="grid-set tr-no-border">
      <div class="button-set">
        <button class="btn-sm" @click="showBulkDialog = true; bulkErrors = []; bulkFile = null">일괄 등록</button>
        <button class="btn-sm" @click="showAddDialog = true">신규 등록</button>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>경로당</th>
            <th>이름</th>
            <th>생년월일</th>
            <th>성별</th>
            <th>전화번호</th>
            <th>상세</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="member in sortedMemberList" :key="member.mbrId">
            <td>{{ member.centerRegionName }} {{ member.centerName }}</td>
            <td>{{ member.mbrName }}</td>
            <td>{{ formatDate(member.mdtlBrth) }}</td>
            <td>{{ member.mdtlGndr === 'M' ? '남' : '여' }}</td>
            <td>{{ formatPhone(member.mdtlTel) }}</td>
            <td>
              <div class="button-set">
                <button class="btn-sm btn-white" @click="openSeniorDialog(member.mbrId)">보기</button>
              </div>
            </td>
          </tr>
          <tr v-if="sortedMemberList.length === 0">
            <td colspan="6" class="text-center">등록된 어르신이 없습니다</td>
          </tr>
        </tbody>
      </table>
      <div v-if="hasMore" class="grid-footer">
        <a href="#" @click.prevent="loadMore">더보기</a>
      </div>
    </div>
  </div>

  <Teleport to="body">
  <!-- 어르신 상세 다이얼로그 -->
  <div class="dialog-set auto-size no-pd bg-dark" :class="{ on: showDetailDialog }">
    <div class="dialog-bg" @click="showDetailDialog = false"></div>
    <div class="dialog">
      <div class="dialog-head border">
        <h6>{{ selectedMember?.mbrName }}</h6>
        <button @click="showDetailDialog = false"></button>
      </div>
      <div class="dialog-body no-pd">
        <div class="senior-dialog-set">
          <div class="tab-set">
            <ul class="tab-header">
              <li :class="{ active: activeTab === 1 }" @click="activeTab = 1">기본 정보</li>
              <li :class="{ active: activeTab === 2 }" @click="switchToVitalTab">생체 데이터</li>
              <li :class="{ active: activeTab === 3 }" @click="switchToConsentTab">약수령 동의서</li>
              <li :class="{ active: activeTab === 4 }" @click="activeTab = 4">결제카드</li>
            </ul>

            <!-- 탭 1: 기본 정보 -->
            <section :class="{ active: activeTab === 1 }">
              <div class="button-set">
                <button class="btn-sm btn-white" @click="openEditDialog">기본 정보 수정</button>
              </div>
              <div class="div-grid-group-set">
                <div class="div-grid-set">
                  <div class="grid-row">
                    <div class="grid-data">
                      <div class="grid-head">이름</div>
                      <div class="grid-body">{{ memberInfo?.mbrName }}</div>
                    </div>
                    <div class="grid-data">
                      <div class="grid-head">생년월일</div>
                      <div class="grid-body">{{ memberInfo?.mdtlBrth }}</div>
                    </div>
                  </div>
                  <div class="grid-row">
                    <div class="grid-data">
                      <div class="grid-head">성별</div>
                      <div class="grid-body">{{ memberInfo?.mdtlGndr === 'M' ? '남' : '여' }}</div>
                    </div>
                    <div class="grid-data">
                      <div class="grid-head">전화번호</div>
                      <div class="grid-body">{{ formatPhone(memberInfo?.mdtlTel || '') }}</div>
                    </div>
                  </div>
                  <div class="grid-row">
                    <div class="grid-data">
                      <div class="grid-head">소속 경로당</div>
                      <div class="grid-body">{{ memberInfo?.centerRegionName || memberInfo?.centerRegion }} {{ memberInfo?.centerName }}</div>
                    </div>
                  </div>
                  <div class="grid-row">
                    <div class="grid-data">
                      <div class="grid-head">주소</div>
                      <div class="grid-body">{{ memberInfo?.mdtlAddr }} {{ memberInfo?.mdtlAddrDtl }}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="div-grid-group-set">
                <div class="div-grid-set">
                  <div class="grid-row">
                    <div class="grid-data">
                      <div class="grid-head">의학적<br/>특이사항</div>
                      <div class="grid-body">{{ memberInfo?.mdtlSpecific || '-' }}</div>
                    </div>
                  </div>
                  <div class="grid-row">
                    <div class="grid-data">
                      <div class="grid-head">복용중인<br/>약 정보</div>
                      <div class="grid-body">{{ memberInfo?.mdtlTakeMedicine || '-' }}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="div-grid-group-set">
                <div class="div-grid-set">
                  <div class="grid-row">
                    <div class="grid-data">
                      <div class="grid-head">보호자 이름</div>
                      <div class="grid-body">{{ memberInfo?.mdtlFmlyName || '-' }}</div>
                    </div>
                    <div class="grid-data">
                      <div class="grid-head">보호자와의<br/>관계</div>
                      <div class="grid-body">{{ getFamilyTypeName(memberInfo?.mdtlFmlyType) }}</div>
                    </div>
                  </div>
                  <div class="grid-row">
                    <div class="grid-data">
                      <div class="grid-head">보호자<br/>연락처</div>
                      <div class="grid-body">{{ formatPhone(memberInfo?.mdtlFmlyPhone || '') || '-' }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <!-- 탭 2: 생체 데이터 -->
            <section :class="{ active: activeTab === 2 }">
              <div class="div-grid-group-set">
                <div class="div-grid-set">
                  <div class="grid-row">
                    <div class="grid-data">
                      <div class="grid-head">혈압</div>
                      <div class="grid-body">
                        <template v-if="vitalInfo?.mbpSbp || vitalInfo?.mbrDbp">
                          {{ vitalInfo.mbpSbp }}/{{ vitalInfo.mbrDbp }} mmHg
                          <span class="text-sm text-gray">({{ vitalInfo.mbpStat }})</span>
                          <br/><span class="text-xs text-gray">{{ vitalInfo.mbpChkDttm }}</span>
                        </template>
                        <template v-else>-</template>
                      </div>
                    </div>
                    <div class="grid-data">
                      <div class="grid-head">혈당</div>
                      <div class="grid-body">
                        <template v-if="vitalInfo?.slvlData">
                          {{ vitalInfo.slvlData }} mg/dL
                          <span class="text-sm text-gray">({{ vitalInfo.slvlMealBoa }}, {{ vitalInfo.slvlStat }})</span>
                          <br/><span class="text-xs text-gray">{{ vitalInfo.slvlChkDttm }}</span>
                        </template>
                        <template v-else>-</template>
                      </div>
                    </div>
                  </div>
                  <div class="grid-row">
                    <div class="grid-data">
                      <div class="grid-head">산소포화도</div>
                      <div class="grid-body">
                        <template v-if="vitalInfo?.oxyData">
                          {{ vitalInfo.oxyData }}%
                          <span class="text-sm text-gray">({{ vitalInfo.oxyStat }})</span>
                          <br/><span class="text-xs text-gray">{{ vitalInfo.oxyChkDttm }}</span>
                        </template>
                        <template v-else>-</template>
                      </div>
                    </div>
                    <div class="grid-data">
                      <div class="grid-head">체온</div>
                      <div class="grid-body">
                        <template v-if="vitalInfo?.tmprData">
                          {{ vitalInfo.tmprData }}℃
                          <br/><span class="text-xs text-gray">{{ vitalInfo.tmprChkDttm }}</span>
                        </template>
                        <template v-else>-</template>
                      </div>
                    </div>
                  </div>
                  <div class="grid-row">
                    <div class="grid-data">
                      <div class="grid-head">체중/BMI</div>
                      <div class="grid-body">
                        <template v-if="vitalInfo?.wgtData">
                          {{ vitalInfo.wgtData }}kg / {{ vitalInfo.wgtBmi }} kg/m²
                          <span class="text-sm text-gray">({{ vitalInfo.wgtStat }})</span>
                          <br/><span class="text-xs text-gray">{{ vitalInfo.wgtChkDttm }}</span>
                        </template>
                        <template v-else>-</template>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="chart-set">
                <div class="chart-header-set">
                  <div class="button-set">
                    <button
                      v-for="(type, index) in chartTypes"
                      :key="index"
                      :class="{ active: activeChartType === index }"
                      @click="changeChartType(index)"
                    >{{ type.label }}</button>
                  </div>
                  <div class="select-set sm">
                    <select v-model="chartPeriod" @change="loadChartData">
                      <option value="3month">최근 3개월</option>
                      <option value="6month">최근 6개월</option>
                      <option value="1year">최근 1년</option>
                    </select>
                  </div>
                </div>
                <canvas ref="chartEl" class="chart"></canvas>
              </div>
            </section>

            <!-- 탭 3: 약수령 동의서 -->
            <section :class="{ active: activeTab === 3 }">
              <div class="grid-set">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>이름</th>
                      <th>관계</th>
                      <th>연락처</th>
                      <th>위임일</th>
                      <th>동의서</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="consent in consentList" :key="consent.consentId">
                      <td>{{ consent.agentName }}</td>
                      <td>{{ consent.agentRelation }}</td>
                      <td>{{ formatPhone(consent.agentPhone) }}</td>
                      <td>{{ consent.signedDate }}</td>
                      <td>
                        <div class="button-set">
                          <button class="btn-sm btn-white" @click="viewConsent(consent.consentId)">보기</button>
                        </div>
                      </td>
                    </tr>
                    <tr v-if="consentList.length === 0">
                      <td colspan="5" class="text-center">등록된 동의서가 없습니다</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <!-- 탭 4: 결제카드 -->
            <section :class="{ active: activeTab === 4 }">
              <div class="card-manage-set">
                <div class="header">
                  <span class="text-bold">등록되어 있는 카드</span>
                  <div class="button-set">
                    <button class="btn-white btn-sm">카드 추가</button>
                  </div>
                </div>
                <div v-for="card in cardList" :key="card.cardId" class="card-info-set">
                  <div class="info">
                    <div class="type">
                      <span>{{ card.cardName }}</span>
                      <div class="sub-info">
                        <span>{{ card.owner }}</span>
                        <span v-if="card.isDefault" class="tag border tag-red">결제 카드</span>
                      </div>
                    </div>
                    <span>{{ card.cardNumber }}</span>
                  </div>
                  <div class="action">
                    <a v-if="!card.isDefault" href="#" @click.prevent="setDefaultCard(card.cardId)">결제 카드로 변경</a>
                    <a href="#" @click.prevent="deleteCard(card.cardId)">삭제</a>
                  </div>
                </div>
                <div v-if="cardList.length === 0" class="empty-message">
                  등록된 카드가 없습니다
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 어르신 등록 다이얼로그 -->
  <div class="dialog-set lg no-pd bg-dark" :class="{ on: showAddDialog }">
    <div class="dialog-bg" @click="showAddDialog = false"></div>
    <div class="dialog">
      <div class="dialog-head border">
        <h6>어르신 정보</h6>
        <button @click="showAddDialog = false"></button>
      </div>
      <div class="dialog-body">
        <div class="add-senior-set">
          <div class="input-group-set">
            <div class="input-set required" :class="{ invalid: addErrors.mbrName }">
              <label>이름</label>
              <input v-model="addForm.mbrName" type="text" />
              <span class="message">{{ addErrors.mbrName }}</span>
            </div>
            <div class="input-set required" :class="{ invalid: addErrors.mbrPwd }">
              <label>비밀번호</label>
              <input v-model="addForm.mbrPwd" type="password" />
              <span class="message">{{ addErrors.mbrPwd }}</span>
            </div>
          </div>
          <div class="input-group-set">
            <div class="input-set required" :class="{ invalid: addErrors.mdtlBrth }">
              <label>생년월일</label>
              <input ref="addBrthRef" type="text" class="bg-ico-calendar" placeholder="YYYY-MM-DD" />
              <span class="message">{{ addErrors.mdtlBrth }}</span>
            </div>
            <div class="select-set required" :class="{ invalid: addErrors.mdtlGndr }">
              <label>성별 선택</label>
              <select v-model="addForm.mdtlGndr">
                <option value="">선택</option>
                <option value="M">남</option>
                <option value="F">여</option>
              </select>
              <span class="message">{{ addErrors.mdtlGndr }}</span>
            </div>
          </div>
          <div class="input-group-set">
            <div class="input-set required" :class="{ invalid: addErrors.mdtlTel }">
              <label>전화번호</label>
              <input v-model="addForm.mdtlTel" type="text" placeholder="010-1234-5678" @input="addForm.mdtlTel = formatPhoneInput(addForm.mdtlTel)" />
              <span class="message">{{ addErrors.mdtlTel }}</span>
            </div>
            <div class="select-set required" :class="{ invalid: addErrors.mdtlCenterId }">
              <label>경로당</label>
              <select v-model="addForm.mdtlCenterId">
                <option value="">선택</option>
                <option v-for="center in centerList" :key="center.id" :value="String(center.id)">
                  {{ center.name }}
                </option>
              </select>
              <span class="message">{{ addErrors.mdtlCenterId }}</span>
            </div>
          </div>
          <AddressSearch
            v-model="addForm.mdtlAddr"
            v-model:zip-code="addForm.mdtlZip"
            v-model:detail-address="addForm.mdtlAddrDtl"
          />
          <div class="line"></div>
          <div class="title">
            <i class="ico-heart"></i>
            <span class="text-lg text-bold">보호자 정보</span>
          </div>
          <div class="input-group-set">
            <div class="input-set">
              <label>이름</label>
              <input v-model="addForm.mdtlFmlyName" type="text" />
            </div>
            <div class="select-set">
              <label>관계</label>
              <select v-model="addForm.mdtlFmlyType">
                <option value="">선택</option>
                <option v-for="type in familyTypeList" :key="type.code" :value="type.code">
                  {{ type.name }}
                </option>
              </select>
            </div>
            <div class="input-set">
              <label>전화번호</label>
              <input v-model="addForm.mdtlFmlyPhone" type="text" placeholder="010-1234-5678" @input="addForm.mdtlFmlyPhone = formatPhoneInput(addForm.mdtlFmlyPhone)" />
            </div>
          </div>
          <div class="line"></div>
          <div class="title">
            <i class="ico-memo"></i>
            <span class="text-lg text-bold">의학적 특이사항</span>
            <span class="text-sm">낙상위험, 시각장애, 청각장애, 복용보조필요, 치매/인지 저하, 알레르기 있음</span>
          </div>
          <div class="input-group-set">
            <div class="input-set">
              <input v-model="addForm.mdtlSpecific" type="text" />
            </div>
          </div>
          <div class="title">
            <i class="ico-medical"></i>
            <span class="text-lg text-bold">복용중인 약</span>
          </div>
          <div class="input-group-set">
            <div class="input-set">
              <input v-model="addForm.mdtlTakeMedicine" type="text" />
            </div>
          </div>
          <div class="button-set">
            <button class="btn-lg" :disabled="isSubmitting" @click="handleAddMember">
              {{ isSubmitting ? '저장 중...' : '저장' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 어르신 수정 다이얼로그 -->
  <div class="dialog-set lg no-pd bg-dark" :class="{ on: showEditDialog }">
    <div class="dialog-bg" @click="showEditDialog = false"></div>
    <div class="dialog">
      <div class="dialog-head border">
        <h6>어르신 정보 수정</h6>
        <button @click="showEditDialog = false"></button>
      </div>
      <div class="dialog-body">
        <div class="add-senior-set">
          <div class="input-group-set">
            <div class="input-set required" :class="{ invalid: editErrors.mbrName }">
              <label>이름</label>
              <input v-model="editForm.mbrName" type="text" />
              <span class="message">{{ editErrors.mbrName }}</span>
            </div>
            <div class="input-set">
              <label>비밀번호</label>
              <input v-model="editForm.mbrPwd" type="password" placeholder="변경 시에만 입력" />
            </div>
          </div>
          <div class="input-group-set">
            <div class="input-set required" :class="{ invalid: editErrors.mdtlBrth }">
              <label>생년월일</label>
              <input ref="editBrthRef" type="text" class="bg-ico-calendar" placeholder="YYYY-MM-DD" />
              <span class="message">{{ editErrors.mdtlBrth }}</span>
            </div>
            <div class="select-set required" :class="{ invalid: editErrors.mdtlGndr }">
              <label>성별 선택</label>
              <select v-model="editForm.mdtlGndr">
                <option value="">선택</option>
                <option value="M">남</option>
                <option value="F">여</option>
              </select>
              <span class="message">{{ editErrors.mdtlGndr }}</span>
            </div>
          </div>
          <div class="input-group-set">
            <div class="input-set required" :class="{ invalid: editErrors.mdtlTel }">
              <label>전화번호</label>
              <input v-model="editForm.mdtlTel" type="text" placeholder="010-1234-5678" @input="editForm.mdtlTel = formatPhoneInput(editForm.mdtlTel)" />
              <span class="message">{{ editErrors.mdtlTel }}</span>
            </div>
            <div class="select-set required" :class="{ invalid: editErrors.mdtlCenterId }">
              <label>경로당</label>
              <select v-model="editForm.mdtlCenterId">
                <option value="">선택</option>
                <option v-for="center in centerList" :key="center.id" :value="String(center.id)">
                  {{ center.name }}
                </option>
              </select>
              <span class="message">{{ editErrors.mdtlCenterId }}</span>
            </div>
          </div>
          <AddressSearch
            v-model="editForm.mdtlAddr"
            v-model:zip-code="editForm.mdtlZip"
            v-model:detail-address="editForm.mdtlAddrDtl"
          />
          <div class="line"></div>
          <div class="title">
            <i class="ico-heart"></i>
            <span class="text-lg text-bold">보호자 정보</span>
          </div>
          <div class="input-group-set">
            <div class="input-set">
              <label>이름</label>
              <input v-model="editForm.mdtlFmlyName" type="text" />
            </div>
            <div class="select-set">
              <label>관계</label>
              <select v-model="editForm.mdtlFmlyType">
                <option value="">선택</option>
                <option v-for="type in familyTypeList" :key="type.code" :value="type.code">
                  {{ type.name }}
                </option>
              </select>
            </div>
            <div class="input-set">
              <label>전화번호</label>
              <input v-model="editForm.mdtlFmlyPhone" type="text" placeholder="010-1234-5678" @input="editForm.mdtlFmlyPhone = formatPhoneInput(editForm.mdtlFmlyPhone)" />
            </div>
          </div>
          <div class="line"></div>
          <div class="title">
            <i class="ico-memo"></i>
            <span class="text-lg text-bold">의학적 특이사항</span>
            <span class="text-sm">낙상위험, 시각장애, 청각장애, 복용보조필요, 치매/인지 저하, 알레르기 있음</span>
          </div>
          <div class="input-group-set">
            <div class="input-set">
              <input v-model="editForm.mdtlSpecific" type="text" />
            </div>
          </div>
          <div class="title">
            <i class="ico-medical"></i>
            <span class="text-lg text-bold">복용중인 약</span>
          </div>
          <div class="input-group-set">
            <div class="input-set">
              <input v-model="editForm.mdtlTakeMedicine" type="text" />
            </div>
          </div>
          <div class="button-set">
            <button class="btn-lg" :disabled="isEditSubmitting" @click="handleEditMember">
              {{ isEditSubmitting ? '저장 중...' : '저장' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 일괄등록 다이얼로그 -->
  <div class="dialog-set lg no-pd bg-dark" :class="{ on: showBulkDialog }">
    <div class="dialog-bg" @click="showBulkDialog = false"></div>
    <div class="dialog">
      <div class="dialog-head border">
        <h6>어르신 일괄 등록</h6>
        <button @click="showBulkDialog = false"></button>
      </div>
      <div class="dialog-body">
        <div class="add-senior-set">
          <p class="text-sm" style="color: var(--color-font-sub);">
            템플릿을 다운로드한 후, 내용을 작성하여 업로드해 주세요.
          </p>
          <div class="input-group-set" style="margin-top: 24px;">
            <div class="input-set col full">
              <label class="text-bold">1. 템플릿 다운로드</label>
              <div class="button-set full">
                <button class="btn-lg btn-dark" style="width: 100%;" @click="handleDownloadTemplate">
                  템플릿 다운로드
                </button>
              </div>
            </div>
          </div>
          <div class="input-group-set" style="margin-top: 32px;">
            <div class="input-set col full">
              <label class="text-bold">2. 파일 업로드</label>
              <div class="file-set">
                <div class="button-set">
                  <button class="btn-sm btn-white" @click="bulkFileRef?.click()">파일 선택</button>
                </div>
                <span class="file-name">{{ bulkFile?.name || '선택된 파일 없음' }}</span>
                <input
                  ref="bulkFileRef"
                  type="file"
                  accept=".xlsx,.xls"
                  @change="handleBulkFileChange"
                />
              </div>
            </div>
          </div>
          <!-- 업로드 에러 목록 -->
          <div v-if="bulkErrors.length > 0" style="margin-top: 32px;">
            <span class="text-bold" style="color: #d32f2f;">검증 오류 ({{ bulkErrors.length }}건)</span>
            <div style="max-height: 200px; overflow-y: auto; margin-top: 8px;">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>행</th>
                    <th>항목</th>
                    <th>오류 내용</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(err, idx) in bulkErrors" :key="idx">
                    <td class="text-center">{{ err.rowNo }}</td>
                    <td class="text-center">{{ bulkFieldLabel(err.field) }}</td>
                    <td>{{ err.message }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="button-set" style="margin-top: 42px;">
            <button class="btn-lg" style="width: 100%;" :disabled="!bulkFile || isBulkUploading" @click="handleBulkUpload">
              {{ isBulkUploading ? '업로드 중...' : '업로드' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 알림 다이얼로그 -->
  <div class="dialog-set sm auto-height" :class="{ on: showAlertDialog }">
    <div class="dialog-bg" @click="showAlertDialog = false"></div>
    <div class="dialog">
      <div class="dialog-body">
        <div class="message-set">
          <svg class="ico32" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="#9ca3af">
            <path d="M256 32c14.2 0 27.3 7.5 34.5 19.8l216 368c7.3 12.4 7.3 27.7 .2 40.1S486.3 480 472 480L40 480c-14.3 0-27.6-7.7-34.7-20.1s-7-27.8 .2-40.1l216-368C228.7 39.5 241.8 32 256 32zm0 128c-13.3 0-24 10.7-24 24l0 112c0 13.3 10.7 24 24 24s24-10.7 24-24l0-112c0-13.3-10.7-24-24-24zm32 224a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z" />
          </svg>
          <span class="message">{{ alertMessage }}</span>
          <div class="button-set">
            <button class="btn-lg" @click="handleAlertConfirm">확인</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  </Teleport>
</template>

<script setup lang="ts">
import { Chart, registerables } from 'chart.js'
import { useNurseApi } from '~/api/services/nurse'
import { getDateRangeByPeriod } from '~/utils/date'
import { formatPhone, formatPhoneInput } from '~/utils/phone'
import type {
  MemberListVO,
  MemberGeneralInfo,
  MemberVitalInfo,
  ConsentVO,
  TownVO,
  CenterVO,
  PaymentCardVO,
  InsertMemberRequest,
  FamilyTypeVO
} from '~/api/types'

Chart.register(...registerables)

definePageMeta({
  layout: 'default'
})

const nurseApi = useNurseApi()

// 검색 폼
const searchForm = reactive({
  searchName: '',
  cdtlCode: '',
  centerId: undefined as number | undefined,
  sortType: 'nameAsc'
})

// 마스터 데이터
const townList = ref<TownVO[]>([])
const centerList = ref<CenterVO[]>([])
const familyTypeList = ref<FamilyTypeVO[]>([])

// 목록 데이터
const memberList = ref<MemberListVO[]>([])
const totalCount = ref(0)
const currentPage = ref(1)
const pageSize = 10

// 상세 데이터
const selectedMember = ref<MemberListVO | null>(null)
const memberInfo = ref<MemberGeneralInfo | null>(null)
const vitalInfo = ref<MemberVitalInfo | null>(null)
const consentList = ref<ConsentVO[]>([])
const cardList = ref<PaymentCardVO[]>([])

// Datepicker refs
const addBrthRef = ref<HTMLInputElement | null>(null)
const editBrthRef = ref<HTMLInputElement | null>(null)
let addBrthPicker: any = null
let editBrthPicker: any = null

// 다이얼로그 상태
const showDetailDialog = ref(false)
const showAddDialog = ref(false)
const showEditDialog = ref(false)
const showAlertDialog = ref(false)
const alertMessage = ref('')
const alertCallback = ref<(() => void) | null>(null)
const showBulkDialog = ref(false)
const bulkFile = ref<File | null>(null)
const bulkFileRef = ref<HTMLInputElement | null>(null)
const isBulkUploading = ref(false)
const bulkErrors = ref<{ rowNo: number; field: string; message: string }[]>([])

const bulkFieldLabel = (field: string) => {
  const map: Record<string, string> = {
    mbrName: '이름',
    mbrPwd: '비밀번호',
    mdtlBrth: '생년월일',
    mdtlGndr: '성별',
    mdtlTel: '전화번호',
    mdtlCenterId: '경로당',
  }
  return map[field] || field
}

const handleAlertConfirm = () => {
  showAlertDialog.value = false
  if (alertCallback.value) {
    alertCallback.value()
    alertCallback.value = null
  }
}
const activeTab = ref(1)

// 등록 폼
const addForm = reactive<InsertMemberRequest>({
  mbrName: '',
  mbrPwd: '',
  mdtlBrth: '',
  mdtlGndr: '',
  mdtlCenterId: '',
  mdtlTel: '',
  mdtlZip: '',
  mdtlAddr: '',
  mdtlAddrDtl: '',
  mdtlFmlyName: '',
  mdtlFmlyType: '',
  mdtlFmlyPhone: '',
  mdtlSpecific: '',
  mdtlTakeMedicine: ''
})

const addErrors = reactive({
  mbrName: '',
  mbrPwd: '',
  mdtlBrth: '',
  mdtlGndr: '',
  mdtlTel: '',
  mdtlCenterId: ''
})

const isSubmitting = ref(false)

// 수정 폼
const editForm = reactive<InsertMemberRequest & { mbrId?: string }>({
  mbrId: '',
  mbrName: '',
  mbrPwd: '',
  mdtlBrth: '',
  mdtlGndr: '',
  mdtlCenterId: '',
  mdtlTel: '',
  mdtlZip: '',
  mdtlAddr: '',
  mdtlAddrDtl: '',
  mdtlFmlyName: '',
  mdtlFmlyType: '',
  mdtlFmlyPhone: '',
  mdtlSpecific: '',
  mdtlTakeMedicine: ''
})

const editErrors = reactive({
  mbrName: '',
  mdtlBrth: '',
  mdtlGndr: '',
  mdtlTel: '',
  mdtlCenterId: ''
})

const isEditSubmitting = ref(false)

// 차트 관련
const chartEl = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null
const chartTypes = [
  { label: '혈압', key: 'bloodPressure' },
  { label: '혈당', key: 'bloodSugar' },
  { label: '산소포화도', key: 'oxygen' },
  { label: 'BMI', key: 'bmi' },
  { label: '몸무게', key: 'weight' },
  { label: '체온', key: 'temperature' }
]
const activeChartType = ref(0)
const chartPeriod = ref('3month')

// 경로당 필터링 (읍면동 선택 시)
const filteredCenterList = computed(() => {
  if (!searchForm.cdtlCode) return centerList.value
  return centerList.value.filter(c => c.regionCode === searchForm.cdtlCode)
})

// 더보기 표시 여부
const sortedMemberList = computed(() => memberList.value)

const hasMore = computed(() => memberList.value.length < totalCount.value)

// 초기 데이터 로드
onMounted(async () => {
  await Promise.all([
    loadTownList(),
    loadCenterList(),
    loadFamilyTypeList(),
    loadMemberList()
  ])
})

const loadTownList = async () => {
  try {
    const res = await nurseApi.getTownList()
    townList.value = res.data || []
  } catch {
    console.error('읍면동 목록 로드 실패')
  }
}

const loadCenterList = async () => {
  try {
    const res = await nurseApi.getCenterList()
    if (res.data.success) {
      centerList.value = res.data.centerList || []
    }
  } catch {
    console.error('경로당 목록 로드 실패')
  }
}

const loadFamilyTypeList = async () => {
  try {
    const res = await nurseApi.getFamilyTypeList()
    familyTypeList.value = (Array.isArray(res.data) ? res.data : []).filter(t => t.useyon === 'Y')
  } catch {
    console.error('보호자 관계 목록 로드 실패')
  }
}

const loadMemberList = async (append = false) => {
  try {
    const res = await nurseApi.getMemberList({
      searchName: searchForm.searchName || undefined,
      cdtlCode: searchForm.cdtlCode || undefined,
      centerId: searchForm.centerId,
      sortType: searchForm.sortType,
      page: currentPage.value,
      size: pageSize
    })
    if (res.data.success) {
      if (append) {
        memberList.value = [...memberList.value, ...(res.data.memberList || [])]
      } else {
        memberList.value = res.data.memberList || []
      }
      totalCount.value = res.data.totalCount || 0
    }
  } catch {
    alertMessage.value = '어르신 목록을 불러오는데 실패했습니다'
    showAlertDialog.value = true
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadMemberList()
}

const resetSearch = () => {
  searchForm.searchName = ''
  searchForm.cdtlCode = ''
  searchForm.centerId = undefined
  searchForm.sortType = 'nameAsc'
  currentPage.value = 1
  loadMemberList()
}

const loadMore = () => {
  currentPage.value++
  loadMemberList(true)
}

// 어르신 상세 조회
const openSeniorDialog = async (mbrId: string) => {
  selectedMember.value = memberList.value.find(m => m.mbrId === mbrId) || null
  activeTab.value = 1
  showDetailDialog.value = true

  await loadMemberDetail(Number(mbrId))
}

const loadMemberDetail = async (mbrId: number) => {
  try {
    const [infoRes, vitalRes] = await Promise.all([
      nurseApi.getMemberGeneralInfo(mbrId),
      nurseApi.getMemberVitalInfo(mbrId)
    ])

    // API 응답이 직접 객체로 옴 (mbrId 필드가 있으면 유효한 응답)
    if (infoRes.data && infoRes.data.mbrId) {
      memberInfo.value = infoRes.data as MemberGeneralInfo
    }
    if (vitalRes.data && (vitalRes.data.resultVO || vitalRes.data.mbpSbp !== undefined)) {
      vitalInfo.value = vitalRes.data.resultVO || vitalRes.data
    }

    // 동의서, 카드 목록은 탭 클릭 시 로드
    consentList.value = []
    cardList.value = []
  } catch {
    alertMessage.value = '상세 정보를 불러오는데 실패했습니다'
    showAlertDialog.value = true
  }
}

// 차트 데이터
const chartData = ref<{ labels: string[]; values: number[]; values2?: number[] }>({ labels: [], values: [] })

// 생체 데이터 탭 전환
const switchToVitalTab = () => {
  activeTab.value = 2
  nextTick(() => {
    loadChartData()
  })
}

// 약수령 동의서 탭 전환
const switchToConsentTab = async () => {
  activeTab.value = 3

  if (!selectedMember.value) return

  try {
    const res = await nurseApi.getConsentList(selectedMember.value.mbrId)
    // code: 0 이면 성공
    if (res.data.code === 0 || res.data.message === 'Success') {
      consentList.value = res.data.resultVO || []
    }
  } catch {
    console.error('동의서 목록 로드 실패')
  }
}

// 기간에 따른 날짜 계산 (YYYY-MM-DD 형식)
const getDateRange = () => {
  return getDateRangeByPeriod(chartPeriod.value)
}

// 차트 데이터 로드
const loadChartData = async () => {
  if (!selectedMember.value) return

  const mbrId = selectedMember.value.mbrId
  const { strtDt, endDt } = getDateRange()
  const chartTypeKey = chartTypes[activeChartType.value]?.key

  try {
    let labels: string[] = []
    let values: number[] = []
    let values2: number[] | undefined = undefined

    switch (chartTypeKey) {
      case 'bloodPressure': {
        const res = await nurseApi.getBpList({ mbrId, strtDt, endDt })
        // 응답이 배열로 직접 오거나 resultList/resultVO에 있을 수 있음
        const list = Array.isArray(res.data) ? res.data : (res.data.resultList || res.data.resultVO || [])
        if (list.length > 0) {
          labels = list.map(item => item.mbpChkDt || item.mbpChkDttm?.substring(0, 10) || '')
          values = list.map(item => item.mbpSbp)
          values2 = list.map(item => item.mbrDbp)
        }
        break
      }
      case 'bloodSugar': {
        const res = await nurseApi.getBsList({ mbrId, strtDt, endDt })
        const list = Array.isArray(res.data) ? res.data : (res.data.resultList || res.data.resultVO || [])
        if (list.length > 0) {
          // 식전/식후 분리하여 날짜별로 매핑
          const beforeMap = new Map<string, number>()
          const afterMap = new Map<string, number>()
          list.forEach(item => {
            const date = item.slvlChkDt || item.slvlChkDttm?.substring(0, 10) || ''
            if (item.slvlMealBoa === '식전') {
              beforeMap.set(date, item.slvlData)
            } else {
              afterMap.set(date, item.slvlData)
            }
          })
          // 고유 날짜 목록
          const dateSet = new Set([...beforeMap.keys(), ...afterMap.keys()])
          labels = Array.from(dateSet)
          values = labels.map(d => beforeMap.get(d) ?? null) as any
          values2 = labels.map(d => afterMap.get(d) ?? null) as any
        }
        break
      }
      case 'oxygen': {
        const res = await nurseApi.getOxygenList({ mbrId, strtDt, endDt })
        const list = Array.isArray(res.data) ? res.data : (res.data.resultList || res.data.resultVO || [])
        if (list.length > 0) {
          labels = list.map(item => item.oxyChkDt || item.oxyChkDttm?.substring(0, 10) || '')
          values = list.map(item => item.oxyData)
        }
        break
      }
      case 'bmi':
      case 'weight': {
        const res = await nurseApi.getWgtList({ mbrId, strtDt, endDt })
        const list = Array.isArray(res.data) ? res.data : (res.data.resultList || res.data.resultVO || [])
        if (list.length > 0) {
          labels = list.map(item => item.wgtChkDt || item.wgtChkDttm?.substring(0, 10) || '')
          values = list.map(item => chartTypeKey === 'bmi' ? item.wgtBmi : item.wgtData)
        }
        break
      }
      case 'temperature': {
        const res = await nurseApi.getTemperatureList({ mbrId, strtDt, endDt })
        const list = Array.isArray(res.data) ? res.data : (res.data.resultList || res.data.resultVO || [])
        if (list.length > 0) {
          labels = list.map(item => item.tmprChkDt || item.tmprChkDttm?.substring(0, 10) || '')
          values = list.map(item => item.tmprData)
        }
        break
      }
    }

    // 날짜 기준 오름차순 정렬 (왼쪽=과거, 오른쪽=최신)
    if (labels.length > 0) {
      const indices = labels.map((_, i) => i)
      indices.sort((a, b) => labels[a].localeCompare(labels[b]))
      labels = indices.map(i => labels[i])
      values = indices.map(i => values[i])
      if (values2) {
        values2 = indices.map(i => values2![i])
      }
    }

    chartData.value = { labels, values, values2 }
    initChart()
  } catch (e) {
    console.error('차트 데이터 로드 실패', e)
    chartData.value = { labels: [], values: [] }
    initChart()
  }
}

const initChart = () => {
  if (!chartEl.value) return

  if (chartInstance) {
    chartInstance.destroy()
  }

  const { labels, values, values2 } = chartData.value
  const chartTypeKey = chartTypes[activeChartType.value]?.key
  const chartLabel = chartTypes[activeChartType.value]?.label || ''

  const hasDualLine = chartTypeKey === 'bloodPressure' || chartTypeKey === 'bloodSugar'
  const firstLabel = chartTypeKey === 'bloodPressure' ? '수축기' : chartTypeKey === 'bloodSugar' ? '식전' : chartLabel

  const datasets: any[] = [{
    label: firstLabel,
    data: values,
    borderColor: '#3B82F6',
    backgroundColor: '#3B82F6',
    borderWidth: 4,
    tension: 0.35,
    pointBackgroundColor: '#3B82F6',
    pointBorderColor: 'rgba(255,255,255,1)',
    pointBorderWidth: 2,
    pointRadius: 3,
    pointHoverRadius: 5,
    fill: false,
    spanGaps: true
  }]

  // 두 번째 라인 데이터 추가 (혈압: 이완기, 혈당: 식후)
  if (hasDualLine && values2) {
    const secondLabel = chartTypeKey === 'bloodPressure' ? '이완기' : '식후'
    datasets.push({
      label: secondLabel,
      data: values2,
      borderColor: '#EF4444',
      backgroundColor: '#EF4444',
      borderWidth: 4,
      tension: 0.35,
      pointBackgroundColor: '#EF4444',
      pointBorderColor: 'rgba(255,255,255,1)',
      pointBorderWidth: 2,
      pointRadius: 3,
      pointHoverRadius: 5,
      fill: false,
      spanGaps: true
    })
  }

  // Y축 범위 설정
  let yMin = 0
  let yMax = 200
  let stepSize = 20

  switch (chartTypeKey) {
    case 'bloodPressure':
      yMin = 40
      yMax = 200
      stepSize = 20
      break
    case 'bloodSugar':
      yMin = 0
      yMax = 300
      stepSize = 50
      break
    case 'oxygen':
      yMin = 80
      yMax = 100
      stepSize = 5
      break
    case 'bmi':
      yMin = 10
      yMax = 40
      stepSize = 5
      break
    case 'weight':
      yMin = 30
      yMax = 120
      stepSize = 10
      break
    case 'temperature':
      yMin = 35
      yMax = 42
      stepSize = 1
      break
  }

  chartInstance = new Chart(chartEl.value, {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: hasDualLine }
      },
      scales: {
        x: {
          grid: { display: false }
        },
        y: {
          suggestedMin: yMin,
          suggestedMax: yMax,
          ticks: { stepSize },
          grid: {
            display: true,
            color: 'rgba(0,0,0,0.15)'
          }
        }
      }
    }
  })
}

const changeChartType = (index: number) => {
  activeChartType.value = index
  loadChartData()
}

// 동의서 보기
const viewConsent = async (consentId: number) => {
  if (!selectedMember.value) return
  try {
    const res = await nurseApi.getConsentImage(consentId, selectedMember.value.mbrId)
    // Content-Type 헤더에서 MediaType 가져오기
    const contentType = res.headers['content-type'] || 'application/octet-stream'
    // Content-Disposition 헤더에서 filename 가져오기
    const contentDisposition = res.headers['content-disposition']
    let filename = 'consent'
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
      if (filenameMatch && filenameMatch[1]) {
        filename = filenameMatch[1].replace(/['"]/g, '')
      }
    }

    const blob = new Blob([res.data], { type: contentType })
    const url = URL.createObjectURL(blob)

    // PDF인 경우 새 탭에서 열기, 그 외는 다운로드
    if (contentType.includes('pdf')) {
      window.open(url, '_blank')
    } else if (contentType.includes('image')) {
      window.open(url, '_blank')
    } else {
      // 다운로드 처리
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
    }

    // URL 해제
    setTimeout(() => URL.revokeObjectURL(url), 100)
  } catch {
    alertMessage.value = '동의서를 불러오는데 실패했습니다'
    showAlertDialog.value = true
  }
}

// 카드 관리
const setDefaultCard = (cardId: number) => {
  console.log('Set default card:', cardId)
  // TODO: API 호출
}

const deleteCard = (cardId: number) => {
  console.log('Delete card:', cardId)
  // TODO: API 호출
}

// 어르신 등록
const validateAddForm = () => {
  let isValid = true
  Object.keys(addErrors).forEach(key => {
    addErrors[key as keyof typeof addErrors] = ''
  })

  if (!addForm.mbrName.trim()) {
    addErrors.mbrName = '이름을 입력해주세요'
    isValid = false
  }
  if (!addForm.mbrPwd.trim()) {
    addErrors.mbrPwd = '비밀번호를 입력해주세요'
    isValid = false
  }
  if (!addForm.mdtlBrth.trim()) {
    addErrors.mdtlBrth = '생년월일을 입력해주세요'
    isValid = false
  }
  if (!addForm.mdtlGndr) {
    addErrors.mdtlGndr = '성별을 선택해주세요'
    isValid = false
  }
  if (!addForm.mdtlTel.trim()) {
    addErrors.mdtlTel = '전화번호를 입력해주세요'
    isValid = false
  }
  if (!addForm.mdtlCenterId) {
    addErrors.mdtlCenterId = '경로당을 선택해주세요'
    isValid = false
  }

  return isValid
}

const handleAddMember = async () => {
  if (!validateAddForm()) return

  isSubmitting.value = true
  try {
    const res = await nurseApi.insertMember(addForm)
    const data = res.data as any
    const code = data.code
    if (code === 0) {
      alertMessage.value = '어르신이 등록되었습니다!'
      alertCallback.value = () => {
        showAddDialog.value = false
        resetAddForm()
      }
      showAlertDialog.value = true
      loadMemberList()
    } else if (code === 20004) {
      alertMessage.value = '이미 등록된 연락처입니다.'
      showAlertDialog.value = true
    } else if (code === 20001) {
      alertMessage.value = '입력값을 확인해주시기 바랍니다.'
      showAlertDialog.value = true
    } else if (code === 1) {
      alertMessage.value = '잠시 후 다시 시도해주세요.'
      showAlertDialog.value = true
    } else {
      alertMessage.value = data.message || '등록에 실패했습니다.'
      showAlertDialog.value = true
    }
  } catch {
    alertMessage.value = '잠시 후 다시 시도해주세요.'
    showAlertDialog.value = true
  } finally {
    isSubmitting.value = false
  }
}

const resetAddForm = () => {
  addForm.mbrName = ''
  addForm.mbrPwd = ''
  addForm.mdtlBrth = ''
  addForm.mdtlGndr = ''
  addForm.mdtlCenterId = ''
  addForm.mdtlTel = ''
  addForm.mdtlZip = ''
  addForm.mdtlAddr = ''
  addForm.mdtlAddrDtl = ''
  addForm.mdtlFmlyName = ''
  addForm.mdtlFmlyType = ''
  addForm.mdtlFmlyPhone = ''
  addForm.mdtlSpecific = ''
  addForm.mdtlTakeMedicine = ''

  if (addBrthPicker) {
    addBrthPicker.setDate({ clear: true })
  }
}

// 일괄등록 - 템플릿 다운로드
const handleDownloadTemplate = async () => {
  try {
    const res = await nurseApi.downloadMemberTemplateExcel()
    const blob = new Blob([res.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = '어르신_일괄등록_양식.xlsx'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  } catch {
    alertMessage.value = '템플릿 다운로드에 실패했습니다'
    showAlertDialog.value = true
  }
}

// 일괄등록 - 파일 선택
const handleBulkFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  bulkFile.value = target.files?.[0] || null
}

// 일괄등록 - 엑셀 업로드
const handleBulkUpload = async () => {
  if (!bulkFile.value) return
  isBulkUploading.value = true
  bulkErrors.value = []
  try {
    const res = await nurseApi.insertMemberExcelByNurse(bulkFile.value)
    const raw = res.data as any
    const data = raw.resultVO ?? raw
    if (data.success || data.isSuccess) {
      alertMessage.value = `총 ${data.totalCount}건 중 ${data.insertedCount}건 등록 완료되었습니다.`
      alertCallback.value = () => {
        showBulkDialog.value = false
        bulkFile.value = null
        bulkErrors.value = []
        if (bulkFileRef.value) bulkFileRef.value.value = ''
      }
      showAlertDialog.value = true
      loadMemberList()
    } else {
      bulkErrors.value = data.errors || []
      alertMessage.value = data.message || '일괄 등록에 실패했습니다'
      showAlertDialog.value = true
    }
  } catch {
    alertMessage.value = '일괄 등록에 실패했습니다'
    showAlertDialog.value = true
  } finally {
    isBulkUploading.value = false
  }
}

// 신규등록 팝업 열릴 때 Datepicker 초기화
watch(showAddDialog, async (open) => {
  if (open) {
    await nextTick()
    if (addBrthRef.value && !addBrthPicker) {
      const { Datepicker } = await import('vanillajs-datepicker')
      const ko = await import('vanillajs-datepicker/locales/ko')
      Object.assign(Datepicker.locales, ko.default || ko)

      addBrthPicker = new Datepicker(addBrthRef.value, {
        autohide: true,
        language: 'ko',
        format: 'yyyy-mm-dd'
      })
      addBrthRef.value.addEventListener('changeDate', (e: Event) => {
        const target = e.target as HTMLInputElement
        addForm.mdtlBrth = target.value
      })
    }
  }
})

// 수정 팝업 열릴 때 Datepicker 초기화
watch(showEditDialog, async (open) => {
  if (open) {
    await nextTick()
    if (editBrthRef.value && !editBrthPicker) {
      const { Datepicker } = await import('vanillajs-datepicker')
      const ko = await import('vanillajs-datepicker/locales/ko')
      Object.assign(Datepicker.locales, ko.default || ko)

      editBrthPicker = new Datepicker(editBrthRef.value, {
        autohide: true,
        language: 'ko',
        format: 'yyyy-mm-dd'
      })
      editBrthRef.value.addEventListener('changeDate', (e: Event) => {
        const target = e.target as HTMLInputElement
        editForm.mdtlBrth = target.value
      })
    }
  }
})

// 어르신 수정
const openEditDialog = async () => {
  if (!memberInfo.value) return

  editForm.mbrId = memberInfo.value.mbrId
  editForm.mbrName = memberInfo.value.mbrName || ''
  editForm.mbrPwd = ''
  editForm.mdtlBrth = memberInfo.value.mdtlBrth || ''
  editForm.mdtlGndr = memberInfo.value.mdtlGndr || ''
  editForm.mdtlCenterId = memberInfo.value.centerId || ''
  editForm.mdtlTel = formatPhoneInput(memberInfo.value.mdtlTel || '')
  editForm.mdtlZip = ''
  editForm.mdtlAddr = memberInfo.value.mdtlAddr || ''
  editForm.mdtlAddrDtl = memberInfo.value.mdtlAddrDtl || ''
  editForm.mdtlFmlyName = memberInfo.value.mdtlFmlyName || ''
  editForm.mdtlFmlyType = memberInfo.value.mdtlFmlyType || ''
  editForm.mdtlFmlyPhone = formatPhoneInput(memberInfo.value.mdtlFmlyPhone || '')
  editForm.mdtlSpecific = memberInfo.value.mdtlSpecific || ''
  editForm.mdtlTakeMedicine = memberInfo.value.mdtlTakeMedicine || ''

  Object.keys(editErrors).forEach(key => {
    editErrors[key as keyof typeof editErrors] = ''
  })

  showEditDialog.value = true

  // 수정 팝업 Datepicker에 기존 생년월일 세팅
  await nextTick()
  if (editBrthRef.value && editForm.mdtlBrth) {
    editBrthRef.value.value = editForm.mdtlBrth
    if (editBrthPicker) {
      editBrthPicker.setDate(editForm.mdtlBrth)
    }
  }
}

const validateEditForm = () => {
  let isValid = true
  Object.keys(editErrors).forEach(key => {
    editErrors[key as keyof typeof editErrors] = ''
  })

  if (!editForm.mbrName.trim()) {
    editErrors.mbrName = '이름을 입력해주세요'
    isValid = false
  }
  if (!editForm.mdtlBrth.trim()) {
    editErrors.mdtlBrth = '생년월일을 입력해주세요'
    isValid = false
  }
  if (!editForm.mdtlGndr) {
    editErrors.mdtlGndr = '성별을 선택해주세요'
    isValid = false
  }
  if (!editForm.mdtlTel.trim()) {
    editErrors.mdtlTel = '전화번호를 입력해주세요'
    isValid = false
  }
  if (!editForm.mdtlCenterId) {
    editErrors.mdtlCenterId = '경로당을 선택해주세요'
    isValid = false
  }

  return isValid
}

const handleEditMember = async () => {
  if (!validateEditForm()) return

  isEditSubmitting.value = true
  try {
    const payload: any = {
      mbrId: String(editForm.mbrId),
      mbrName: editForm.mbrName,
      mdtlBrth: editForm.mdtlBrth,
      mdtlGndr: editForm.mdtlGndr,
      mdtlCenterId: String(editForm.mdtlCenterId),
      mdtlTel: editForm.mdtlTel,
      mdtlZip: editForm.mdtlZip || '',
      mdtlAddr: editForm.mdtlAddr,
      mdtlAddrDtl: editForm.mdtlAddrDtl,
      mdtlFmlyName: editForm.mdtlFmlyName,
      mdtlFmlyType: editForm.mdtlFmlyType,
      mdtlFmlyPhone: editForm.mdtlFmlyPhone,
      mdtlSpecific: editForm.mdtlSpecific,
      mdtlTakeMedicine: editForm.mdtlTakeMedicine
    }

    // 비밀번호가 입력된 경우에만 포함
    if (editForm.mbrPwd.trim()) {
      payload.mbrPwd = editForm.mbrPwd
    }

    const res = await nurseApi.updateMemberInfo(payload)
    if (res.data.success) {
      showEditDialog.value = false
      alertMessage.value = '어르신 정보가 수정되었습니다'
      showAlertDialog.value = true

      // 상세 정보 다시 로드
      await loadMemberDetail(Number(editForm.mbrId))
      // 목록도 갱신
      loadMemberList()
    } else {
      alertMessage.value = res.data.message || '수정에 실패했습니다'
      showAlertDialog.value = true
    }
  } catch {
    alertMessage.value = '수정에 실패했습니다'
    showAlertDialog.value = true
  } finally {
    isEditSubmitting.value = false
  }
}


// 보호자 관계 코드 → 명칭 변환
const getFamilyTypeName = (code: string | undefined): string => {
  if (!code) return '-'
  const found = familyTypeList.value.find(t => t.code === code)
  return found?.name || code
}

// 유틸리티 함수
const formatDate = (dateStr: string): string => {
  if (!dateStr) return '-'
  if (dateStr.length === 8) {
    return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`
  }
  return dateStr
}


// 클린업
onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
})
</script>

<style scoped>
.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 12px 8px;
  text-align: center;
  border-bottom: 1px solid var(--color-border);
}

.data-table th {
  background-color: var(--color-bg-gray);
  font-weight: 500;
}

.data-table td .button-set {
  display: flex;
  justify-content: center;
}

.text-center {
  text-align: center;
}

.empty-message {
  padding: 40px;
  text-align: center;
  color: var(--color-font-gray);
}

.dialog-set .message-set {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 24px;
  text-align: center;
}

.dialog-set .message-set .message {
  line-height: 1.5;
}

</style>
